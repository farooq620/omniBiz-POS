const prisma = require("../prisma");

function generatePurchaseNo() {
  return `PUR-${Date.now()}`;
}

// CREATE PURCHASE — stock ADD hota hai (sale ka ulta), costPrice bhi update ho sakti hai
async function createPurchase(req, res) {
  try {
    const businessId = req.user.businessId;
    const userId = req.user.userId;
    const { supplierId, items, discount, tax, paidAmount, updateCostPrice } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: "items array required (productId, quantity, cost)" });
    }

    const productIds = items.map((i) => i.productId);
    const products = await prisma.product.findMany({ where: { id: { in: productIds }, businessId } });

    if (products.length !== productIds.length) {
      return res.status(404).json({ success: false, message: "Ek ya zyada products nahi mile" });
    }

    let subtotal = 0;
    const purchaseItemsData = [];

    for (const item of items) {
      const product = products.find((p) => p.id === item.productId);
      const qty = parseInt(item.quantity);
      const cost = item.cost != null ? parseFloat(item.cost) : product.costPrice;

      if (qty <= 0) {
        return res.status(400).json({ success: false, message: `Invalid quantity for ${product.name}` });
      }

      const lineTotal = cost * qty;
      subtotal += lineTotal;

      purchaseItemsData.push({ productId: product.id, quantity: qty, costAtPurchase: cost, lineTotal });
    }

    const discountVal = discount ? parseFloat(discount) : 0;
    const taxVal = tax ? parseFloat(tax) : 0;
    const total = subtotal - discountVal + taxVal;
    const paid = paidAmount != null ? parseFloat(paidAmount) : total;
    const paymentStatus = paid >= total ? "paid" : paid === 0 ? "unpaid" : "partial";

    const purchase = await prisma.$transaction(async (tx) => {
      const newPurchase = await tx.purchase.create({
        data: {
          purchaseNo: generatePurchaseNo(),
          businessId,
          supplierId: supplierId || null,
          userId,
          subtotal, discount: discountVal, tax: taxVal, total,
          paidAmount: paid, paymentStatus,
          items: { create: purchaseItemsData },
        },
        include: { items: { include: { product: true } }, supplier: true },
      });

      // Stock ADD karo (purchase ka matlab hai naya maal aaya)
      for (const item of purchaseItemsData) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stockQty: { increment: item.quantity } },
        });

        // Optional: agar owner chahe to naya costPrice product mein bhi update ho jaye
        if (updateCostPrice) {
          await tx.product.update({
            where: { id: item.productId },
            data: { costPrice: item.costAtPurchase },
          });
        }
      }

      return newPurchase;
    });

    return res.status(201).json({ success: true, data: purchase });
  } catch (error) {
    console.error("Create Purchase Error:", error);
    return res.status(500).json({ success: false, message: "Server error while creating purchase" });
  }
}

async function getPurchases(req, res) {
  try {
    const businessId = req.user.businessId;
    const { supplierId, fromDate, toDate } = req.query;

    const where = { businessId };
    if (supplierId) where.supplierId = supplierId;
    if (fromDate || toDate) {
      where.createdAt = {};
      if (fromDate) where.createdAt.gte = new Date(fromDate);
      if (toDate) where.createdAt.lte = new Date(toDate);
    }

    const purchases = await prisma.purchase.findMany({
      where, include: { items: { include: { product: true } }, supplier: true },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({ success: true, data: purchases });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function getPurchaseById(req, res) {
  try {
    const { id } = req.params;
    const purchase = await prisma.purchase.findFirst({
      where: { id, businessId: req.user.businessId },
      include: { items: { include: { product: true } }, supplier: true, user: true },
    });
    if (!purchase) return res.status(404).json({ success: false, message: "Purchase not found" });
    return res.status(200).json({ success: true, data: purchase });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

module.exports = { createPurchase, getPurchases, getPurchaseById };