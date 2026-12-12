const prisma = require("../prisma");
const PDFDocument = require("pdfkit");
const { generateBarcodeImage } = require("../utils/barcode");
const { COUNTRY_CURRENCY_MAP } = require("../utils/currency");


// Naya invoice number generate karta hai: INV-<timestamp>
function generateInvoiceNo() {
    return `INV-${Date.now()}`;
}

// CREATE SALE — bill banata hai, stock kam karta hai, price_at_sale save karta hai
async function createSale(req, res) {
    try {
        const businessId = req.user.businessId;
        const userId = req.user.userId;
        const { clientRef, customerId, items, discount, tax, paidAmount, paymentMethod, orderType, tableId, shippingAddress } = req.body;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ success: false, message: "items array required (productId, quantity)" });
        }

        const ref = clientRef ? String(clientRef).slice(0, 64) : null;
        if (ref) {
            const existing = await prisma.sale.findFirst({
                where: { businessId, clientRef: ref },
                include: { items: { include: { product: true } }, customer: true, table: true },
            });
            if (existing) return res.status(200).json({ success: true, data: existing, duplicate: true });
        }

        // Sab products fetch karo aur stock check karo
        const productIds = items.map((i) => i.productId);
        const products = await prisma.product.findMany({
            where: { id: { in: productIds }, businessId, isActive: true },
        });

        if (products.length !== productIds.length) {
            return res.status(404).json({ success: false, message: "Ek ya zyada products nahi mile" });
        }

        let subtotal = 0;
        const saleItemsData = [];

        for (const item of items) {
            const product = products.find((p) => p.id === item.productId);
            const qty = parseInt(item.quantity);

            if (qty <= 0) {
                return res.status(400).json({ success: false, message: `Invalid quantity for ${product.name}` });
            }
            if (product.stockQty < qty) {
                return res.status(400).json({ success: false, message: `Stock kam hai: ${product.name} (available: ${product.stockQty})` });
            }

            const lineTotal = product.sellingPrice * qty;
            subtotal += lineTotal;

            saleItemsData.push({
                productId: product.id,
                quantity: qty,
                priceAtSale: product.sellingPrice, // IMPORTANT: current price lock ho gaya
                lineTotal,
            });
        }

        const discountVal = discount ? parseFloat(discount) : 0;
        const taxVal = tax ? parseFloat(tax) : 0;
        const total = subtotal - discountVal + taxVal;
        const paid = paidAmount != null ? parseFloat(paidAmount) : total;

        let paymentStatus = "paid";
        if (paid < total) paymentStatus = paid === 0 ? "unpaid" : "partial";

        // Transaction: sale + items banao, aur stock ek sath update karo
        const sale = await prisma.$transaction(async (tx) => {
            const newSale = await tx.sale.create({
                data: {
                    invoiceNo: generateInvoiceNo(),
                    clientRef: ref,
                    businessId,
                    customerId: customerId || null,
                    userId,
                    subtotal,
                    discount: discountVal,
                    tax: taxVal,
                    total,
                    paidAmount: paid,
                    paymentStatus,
                    paymentMethod: paymentMethod || "cash",
                    orderType: orderType || "retail",           // ADD
                    tableId: tableId || null,                    // ADD
                    shippingAddress: shippingAddress || null,
                    items: { create: saleItemsData },
                },
                include: { items: { include: { product: true } }, customer: true },
            });

            // Stock kam karo har product ka
            for (const item of saleItemsData) {
                await tx.product.update({
                    where: { id: item.productId },
                    data: { stockQty: { decrement: item.quantity } },
                });
            }
            if (orderType === "dine_in" && tableId) {
                await tx.table.update({ where: { id: tableId }, data: { status: "occupied" } });
            }

            return newSale;
        });

        return res.status(201).json({ success: true, data: sale });
    } catch (error) {
        console.error("Create Sale Error:", error);
        return res.status(500).json({ success: false, message: "Server error while creating sale" });
    }
}

// GET all sales (business-scoped, filters ke sath)
async function getSales(req, res) {
    try {
        const businessId = req.user.businessId;
        const { customerId, paymentStatus, fromDate, toDate } = req.query;

        const where = { businessId };
        if (customerId) where.customerId = customerId;
        if (paymentStatus) where.paymentStatus = paymentStatus;
        if (fromDate || toDate) {
            where.createdAt = {};
            if (fromDate) where.createdAt.gte = new Date(fromDate);
            if (toDate) where.createdAt.lte = new Date(toDate);
        }

        const sales = await prisma.sale.findMany({
            where,
            include: { items: { include: { product: true } }, customer: true },
            orderBy: { createdAt: "desc" },
        });

        return res.status(200).json({ success: true, data: sales });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error" });
    }
}

// GET single sale/invoice
async function getSaleById(req, res) {
    try {
        const { id } = req.params;
        const sale = await prisma.sale.findFirst({
            where: { id, businessId: req.user.businessId },
            include: { items: { include: { product: true } }, customer: true, user: true },
        });
        if (!sale) return res.status(404).json({ success: false, message: "Sale not found" });
        return res.status(200).json({ success: true, data: sale });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Server error" });
    }
}

// CANCEL/DELETE sale — stock wapas add karta hai
async function cancelSale(req, res) {
    try {
        const { id } = req.params;
        const businessId = req.user.businessId;

        const sale = await prisma.sale.findFirst({
            where: { id, businessId },
            include: { items: true },
        });
        if (!sale) return res.status(404).json({ success: false, message: "Sale not found" });

        await prisma.$transaction(async (tx) => {
            // Stock wapas add karo
            for (const item of sale.items) {
                await tx.product.update({
                    where: { id: item.productId },
                    data: { stockQty: { increment: item.quantity } },
                });
            }
            await tx.saleItem.deleteMany({ where: { saleId: id } });
            await tx.sale.delete({ where: { id } });
        });

        return res.status(200).json({ success: true, message: "Sale cancelled, stock restored" });
    } catch (error) {
        console.error("Cancel Sale Error:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
}

// ============ CUSTOMER KA BILL (Invoice) ============
async function printCustomerBill(req, res) {
    try {
        const { id } = req.params;
        const businessId = req.user.businessId;

        const sale = await prisma.sale.findFirst({
            where: { id, businessId },
            include: { items: { include: { product: true } }, customer: true, business: true, table: true },
        });
        if (!sale) return res.status(404).json({ success: false, message: "Sale not found" });

        const { COUNTRY_CURRENCY_MAP } = require("../utils/currency");
        const currencySymbol = Object.values(COUNTRY_CURRENCY_MAP).find(
            (c) => c.currency === sale.business.currency
        )?.symbol || sale.business.currency || "Rs.";

        const barcodeBuffer = await generateBarcodeImage(sale.invoiceNo);

        const headerHeight = 110;    // pehle 90 tha
        const rowHeight = 18;
        const footerHeight = 280;    // pehle 220 tha — extra safety space   // barcode + footer text ke liye jagah
        const pageHeight = headerHeight + sale.items.length * rowHeight + footerHeight;

        const PAGE_WIDTH = 227;
        const doc = new PDFDocument({ margin: 14, size: [PAGE_WIDTH, pageHeight] });

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename=bill-${sale.invoiceNo}.pdf`);
        doc.pipe(res);

        let y = 14;

        // ---- Header ----
        doc.fontSize(14).font("Helvetica-Bold").text(sale.business.name.toUpperCase(), 14, y, { width: PAGE_WIDTH - 28, align: "center" });
        y += 16;
        doc.fontSize(8).font("Helvetica-Bold").text("SALES INVOICE", 14, y, { width: PAGE_WIDTH - 28, align: "center" });
        y += 16;

        doc.fontSize(7.5).font("Helvetica");
        doc.text(`Invoice No: ${sale.invoiceNo}`, 14, y);
        y += 10;
        doc.text(`Date: ${new Date(sale.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}, ${new Date(sale.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}`, 14, y);
        y += 10;
        if (sale.table) {
            doc.text(`Table: ${sale.table.number}`, 14, y);
            y += 10;
        }
        doc.text(`Customer: ${sale.customer ? sale.customer.name : "Walk-in"}`, 14, y);
        y += 14;

        doc.moveTo(14, y).lineTo(PAGE_WIDTH - 14, y).lineWidth(1).stroke();
        y += 10;

        // ---- Table ----
        const col = { item: 14, qty: 122, price: 152, total: 188 };
        const colWidth = { item: 105, qty: 26, price: 32, total: 35 };

        doc.fontSize(7).font("Helvetica-Bold");
        doc.text("ITEM", col.item, y, { width: colWidth.item });
        doc.text("QTY", col.qty, y, { width: colWidth.qty, align: "right" });
        doc.text("PRICE", col.price, y, { width: colWidth.price, align: "right" });
        doc.text("TOTAL", col.total, y, { width: colWidth.total, align: "right" });

        y += 14;
        doc.moveTo(14, y).lineTo(PAGE_WIDTH - 14, y).stroke();
        y += 10;

        doc.font("Helvetica").fontSize(7.5);
        sale.items.forEach((item) => {
            doc.text(item.product.name, col.item, y, { width: colWidth.item });
            doc.text(String(item.quantity), col.qty, y, { width: colWidth.qty, align: "right" });
            doc.text(item.priceAtSale.toFixed(0), col.price, y, { width: colWidth.price, align: "right" });
            doc.text(item.lineTotal.toFixed(0), col.total, y, { width: colWidth.total, align: "right" });
            y += rowHeight;
        });

        y += 4;
        doc.moveTo(14, y).lineTo(PAGE_WIDTH - 14, y).stroke();
        y += 14;


        // ---- Totals (fixed columns, koi overflow nahi) ----
        const labelX = 14;
        const labelWidth = 100;
        const amountX = 100;
        const amountWidth = PAGE_WIDTH - 14 - amountX;

        doc.fontSize(8).font("Helvetica");
        doc.text("Subtotal", labelX, y, { width: labelWidth });
        doc.text(`${currencySymbol} ${sale.subtotal.toFixed(2)}`, amountX, y, { width: amountWidth, align: "right" });
        y += 13;

        doc.text("Discount", labelX, y, { width: labelWidth });
        doc.text(`${currencySymbol} ${sale.discount.toFixed(2)}`, amountX, y, { width: amountWidth, align: "right" });
        y += 15;

        doc.moveTo(14, y).lineTo(PAGE_WIDTH - 14, y).stroke();
        y += 10;

        doc.fontSize(10).font("Helvetica-Bold");
        doc.text("NET AMOUNT", labelX, y, { width: labelWidth });
        doc.text(`${currencySymbol} ${sale.total.toFixed(2)}`, amountX, y, { width: amountWidth, align: "right" });
        y += 18;

        doc.fontSize(8).font("Helvetica-Bold").fillColor("#333");
        doc.text(`PAID • ${sale.paymentMethod.toUpperCase()}`, 14, y, { width: PAGE_WIDTH - 28, align: "center" });
        y += 22;

        // ---- Thank you footer text (poora, bilkul jaisa tha) ----
        doc.fontSize(10).font("Helvetica-Bold").fillColor("#000")
            .text("THANK YOU!", 14, y, { width: PAGE_WIDTH - 28, align: "center" });
        y += 14;

        doc.fontSize(7).font("Helvetica").fillColor("#444")
            .text("We appreciate your business.", 14, y, { width: PAGE_WIDTH - 28, align: "center" });
        y += 11;

        doc.text("Please keep this receipt for your records.", 14, y, { width: PAGE_WIDTH - 28, align: "center" });
        y += 18;

        // ---- Barcode (ab NEECHE, footer text ke baad) ----
        doc.image(barcodeBuffer, (PAGE_WIDTH - 150) / 2, y, { width: 150 });
        y += 58;

        doc.fontSize(7).font("Helvetica").fillColor("#000")
            .text(sale.invoiceNo, 14, y, { width: PAGE_WIDTH - 28, align: "center" });
        y += 14;

        doc.fontSize(6.5).font("Helvetica").fillColor("#777")
            .text("Powered by Ayarah POS", 14, y, { width: PAGE_WIDTH - 28, align: "center" });

        doc.end();
    } catch (error) {
        console.error("Print Bill Error:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
}
// ============ KITCHEN TOKEN (sirf item + table, price NAHI) ============
async function printKitchenToken(req, res) {
    try {
        const { id } = req.params;
        const businessId = req.user.businessId;

        const sale = await prisma.sale.findFirst({
            where: { id, businessId },
            include: { items: { include: { product: true } } },
        });
        if (!sale) return res.status(404).json({ success: false, message: "Sale not found" });

        // Height ko sahi tarah calculate karo — zyada khali jagah nahi
        const headerHeight = 100;
        const rowHeight = 22;
        const footerHeight = 30;
        const pageHeight = headerHeight + sale.items.length * rowHeight + footerHeight;

        const PAGE_WIDTH = 227;
        const doc = new PDFDocument({ margin: 14, size: [PAGE_WIDTH, pageHeight] });

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename=kitchen-token-${sale.invoiceNo}.pdf`);
        doc.pipe(res);

        doc.fontSize(14).font("Helvetica-Bold").text("KITCHEN ORDER", { align: "center" });

        let y = doc.y + 6;
        doc.fontSize(11).text("ORDER", 14, y, { width: PAGE_WIDTH - 28, align: "center" });

        y += 16;
        doc.fontSize(8).font("Helvetica").text(`Token: ${sale.invoiceNo}`, 14, y, { width: PAGE_WIDTH - 28, align: "center" });

        y += 11;
        doc.text(new Date(sale.createdAt).toLocaleTimeString(), 14, y, { width: PAGE_WIDTH - 28, align: "center" });

        y += 14;
        doc.moveTo(14, y).lineTo(PAGE_WIDTH - 14, y).lineWidth(1.5).stroke();
        y += 14;

        doc.fontSize(12).font("Helvetica-Bold");
        sale.items.forEach((item) => {
            doc.text(`${item.quantity} x  ${item.product.name}`, 14, y, { width: PAGE_WIDTH - 28 });
            y += rowHeight;
        });

        doc.moveTo(14, y).lineTo(PAGE_WIDTH - 14, y).stroke();

        doc.end();
    } catch (error) {
        console.error("Print Kitchen Token Error:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
}

// UPDATE ORDER STATUS — e-commerce orders ke liye (pending -> confirmed -> shipped -> delivered)
async function updateOrderStatus(req, res) {
    try {
        const { id } = req.params;
        const { orderStatus } = req.body || {};

        const validStatuses = ["pending", "confirmed", "shipped", "delivered"];
        if (!validStatuses.includes(orderStatus)) {
            return res.status(400).json({ success: false, message: `orderStatus must be one of: ${validStatuses.join(", ")}` });
        }

        const sale = await prisma.sale.findFirst({ where: { id, businessId: req.user.businessId } });
        if (!sale) return res.status(404).json({ success: false, message: "Order not found" });

        const updated = await prisma.sale.update({ where: { id }, data: { orderStatus } });
        return res.status(200).json({ success: true, data: updated });
    } catch (error) {
        console.error("Update Order Status Error:", error);
        return res.status(500).json({ success: false, message: "Server error" });
    }
}

module.exports = { createSale, getSales, getSaleById, cancelSale, printCustomerBill, printKitchenToken, updateOrderStatus };