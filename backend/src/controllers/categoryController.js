const prisma = require("../prisma");

async function createCategory(req, res) {
  try {
    const { name } = req.body;
    const businessId = req.user.businessId;
    if (!name) return res.status(400).json({ success: false, message: "Category name required" });

    const existing = await prisma.category.findFirst({ where: { businessId, name } });
    if (existing) return res.status(409).json({ success: false, message: "Category already exists" });

    const category = await prisma.category.create({ data: { name, businessId } });
    return res.status(201).json({ success: true, data: category });
  } catch (error) {
    console.error("Create Category Error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function getCategories(req, res) {
  try {
    const categories = await prisma.category.findMany({ where: { businessId: req.user.businessId } });
    return res.status(200).json({ success: true, data: categories });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function updateCategory(req, res) {
  try {
    const { id } = req.params;
    const { name } = req.body;
    const category = await prisma.category.findFirst({ where: { id, businessId: req.user.businessId } });
    if (!category) return res.status(404).json({ success: false, message: "Category not found" });

    const updated = await prisma.category.update({ where: { id }, data: { name } });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function deleteCategory(req, res) {
  try {
    const { id } = req.params;
    const category = await prisma.category.findFirst({ where: { id, businessId: req.user.businessId } });
    if (!category) return res.status(404).json({ success: false, message: "Category not found" });

    await prisma.category.delete({ where: { id } });
    return res.status(200).json({ success: true, message: "Category deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

module.exports = { createCategory, getCategories, updateCategory, deleteCategory };