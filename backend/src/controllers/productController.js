const { generateBarcodeNumber, generateBarcodeImage } = require("../utils/barcode");
const prisma = require("../prisma");
const PDFDocument = require("pdfkit");

// CREATE product — agar barcode na diya ho to khud generate karta hai

async function createProduct(req, res) {
  try {
    const businessId = req.user.businessId;
    const {
      name, sku, barcode, categoryId, costPrice, sellingPrice, stockQty, unit, imageUrl,
      size, color, variant, brand, model, serialNumber, warranty, batchNumber, expiryDate, dimensions,
    } = req.body;


    if (!name || !categoryId || sellingPrice == null) {
      return res.status(400).json({ success: false, message: "name, categoryId and sellingPrice are required" });
    }

    const category = await prisma.category.findFirst({ where: { id: categoryId, businessId } });
    if (!category) return res.status(404).json({ success: false, message: "Category not found for this business" });

    // BARCODE LOGIC: agar owner ne manually nahi diya, to auto-generate karo
    let finalBarcode = barcode;
    if (!finalBarcode) {
      let unique = false;
      while (!unique) {
        finalBarcode = generateBarcodeNumber(businessId);
        const clash = await prisma.product.findFirst({ where: { businessId, barcode: finalBarcode } });
        if (!clash) unique = true;
      }
    } else {
      const clash = await prisma.product.findFirst({ where: { businessId, barcode: finalBarcode } });
      if (clash) return res.status(409).json({ success: false, message: "This barcode already exists for your business" });
    }

    const product = await prisma.product.create({
      data: {
        name, sku, barcode: finalBarcode, categoryId, businessId,
        costPrice: costPrice != null && costPrice !== "" ? parseFloat(costPrice) : 0,
        sellingPrice: parseFloat(sellingPrice),
        stockQty: stockQty ? parseInt(stockQty) : 0,
        unit, imageUrl, size, color, variant, brand, model,
        serialNumber, warranty, batchNumber,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        dimensions,
      },
    });

    return res.status(201).json({ success: true, data: product });
  } catch (error) {
    console.error("Create Product Error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function getProducts(req, res) {
  try {
    const businessId = req.user.businessId;
    const { categoryId, search, lowStock } = req.query;

    const where = { businessId, isActive: true };
    if (categoryId) where.categoryId = categoryId;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { sku: { contains: search, mode: "insensitive" } },
        { barcode: { contains: search, mode: "insensitive" } },
      ];
    }
    if (lowStock === "true") where.stockQty = { lte: 5 };

    const products = await prisma.product.findMany({
      where, include: { category: true }, orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({ success: true, data: products });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function getProductById(req, res) {
  try {
    const { id } = req.params;
    const product = await prisma.product.findFirst({
      where: { id, businessId: req.user.businessId }, include: { category: true },
    });
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    return res.status(200).json({ success: true, data: product });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// GET barcode by scanning — billing screen isse use karega
async function getProductByBarcode(req, res) {
  try {
    const { barcode } = req.params;
    const product = await prisma.product.findFirst({
      where: {
        businessId: req.user.businessId,
        isActive: true,
        OR: [{ barcode }, { sku: barcode }],
      },
      include: { category: true },
    });
    if (!product) return res.status(404).json({ success: false, message: "Product not found for this barcode" });
    return res.status(200).json({ success: true, data: product });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// Barcode ka printable image (PNG) return karta hai
async function getProductBarcodeImage(req, res) {
  try {
    const { id } = req.params;
    const product = await prisma.product.findFirst({ where: { id, businessId: req.user.businessId } });
    if (!product || !product.barcode) {
      return res.status(404).json({ success: false, message: "Barcode not found for this product" });
    }

    const imageBuffer = await generateBarcodeImage(product.barcode);
    res.set("Content-Type", "image/png");
    return res.send(imageBuffer);
  } catch (error) {
    console.error("Barcode Image Error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function updateProduct(req, res) {
  try {
    const { id } = req.params;
    const businessId = req.user.businessId;
    const product = await prisma.product.findFirst({ where: { id, businessId } });
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    const data = { ...req.body };
    if (data.costPrice != null) data.costPrice = parseFloat(data.costPrice);
    if (data.sellingPrice != null) data.sellingPrice = parseFloat(data.sellingPrice);
    if (data.stockQty != null) data.stockQty = parseInt(data.stockQty);
    if (data.expiryDate) data.expiryDate = new Date(data.expiryDate);
    delete data.businessId;

    const updated = await prisma.product.update({ where: { id }, data });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function deleteProduct(req, res) {
  try {
    const { id } = req.params;
    const product = await prisma.product.findFirst({ where: { id, businessId: req.user.businessId } });
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    await prisma.product.update({ where: { id }, data: { isActive: false } });
    return res.status(200).json({ success: true, message: "Product deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// Bulk barcode labels — sab active products ke labels ek PDF mein (sticker sheet jaisa)
async function printBulkBarcodeLabels(req, res) {
  try {
    const businessId = req.user.businessId;
    const products = await prisma.product.findMany({
      where: { businessId, isActive: true, barcode: { not: null } },
    });

    if (products.length === 0) {
      return res.status(404).json({ success: false, message: "Koi products nahi mile" });
    }

    const doc = new PDFDocument({ margin: 10, size: "A4" });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "attachment; filename=barcode-labels.pdf");
    doc.pipe(res);

    const labelWidth = 180, labelHeight = 80;
    let x = 10, y = 10;

    for (const product of products) {
      const barcodeBuffer = await generateBarcodeImage(product.barcode);

      doc.rect(x, y, labelWidth, labelHeight).stroke();
      doc.fontSize(8).font("Helvetica-Bold").text(product.name, x + 5, y + 5, { width: labelWidth - 10 });
      doc.fontSize(8).font("Helvetica").text(`Rs. ${product.sellingPrice}`, x + 5, y + 18);
      doc.image(barcodeBuffer, x + 10, y + 30, { width: labelWidth - 20 });

      x += labelWidth + 10;
      if (x + labelWidth > 580) {
        x = 10;
        y += labelHeight + 10;
      }
      if (y + labelHeight > 800) {
        doc.addPage();
        x = 10; y = 10;
      }
    }

    doc.end();
  } catch (error) {
    console.error("Bulk Barcode Print Error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

module.exports = {
  createProduct, getProducts, getProductById, getProductByBarcode,
  getProductBarcodeImage, updateProduct, deleteProduct, printBulkBarcodeLabels
};