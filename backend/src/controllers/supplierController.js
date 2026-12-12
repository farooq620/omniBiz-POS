const prisma = require("../prisma");

async function createSupplier(req, res) {
  try {
    const { name, phone, email, address } = req.body;
    if (!name) return res.status(400).json({ success: false, message: "Name required" });

    const supplier = await prisma.supplier.create({
      data: { name, phone, email, address, businessId: req.user.businessId },
    });
    return res.status(201).json({ success: true, data: supplier });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function getSuppliers(req, res) {
  try {
    const { search } = req.query;
    const where = { businessId: req.user.businessId };
    if (search) where.name = { contains: search, mode: "insensitive" };

    const suppliers = await prisma.supplier.findMany({ where, orderBy: { createdAt: "desc" } });
    return res.status(200).json({ success: true, data: suppliers });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function getSupplierById(req, res) {
  try {
    const { id } = req.params;
    const supplier = await prisma.supplier.findFirst({
      where: { id, businessId: req.user.businessId },
      include: { purchases: { include: { items: true } } },
    });
    if (!supplier) return res.status(404).json({ success: false, message: "Supplier not found" });
    return res.status(200).json({ success: true, data: supplier });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function updateSupplier(req, res) {
  try {
    const { id } = req.params;
    const supplier = await prisma.supplier.findFirst({ where: { id, businessId: req.user.businessId } });
    if (!supplier) return res.status(404).json({ success: false, message: "Supplier not found" });

    const updated = await prisma.supplier.update({ where: { id }, data: req.body });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function deleteSupplier(req, res) {
  try {
    const { id } = req.params;
    const supplier = await prisma.supplier.findFirst({ where: { id, businessId: req.user.businessId } });
    if (!supplier) return res.status(404).json({ success: false, message: "Supplier not found" });

    await prisma.supplier.delete({ where: { id } });
    return res.status(200).json({ success: true, message: "Supplier deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

module.exports = { createSupplier, getSuppliers, getSupplierById, updateSupplier, deleteSupplier };