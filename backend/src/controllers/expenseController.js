const prisma = require("../prisma");

async function createExpense(req, res) {
  try {
    const { title, amount, category, note } = req.body;
    if (!title || amount == null) return res.status(400).json({ success: false, message: "title and amount required" });

    const expense = await prisma.expense.create({
      data: { title, amount: parseFloat(amount), category, note, businessId: req.user.businessId },
    });
    return res.status(201).json({ success: true, data: expense });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function getExpenses(req, res) {
  try {
    const { category, fromDate, toDate } = req.query;
    const where = { businessId: req.user.businessId };
    if (category) where.category = category;
    if (fromDate || toDate) {
      where.createdAt = {};
      if (fromDate) where.createdAt.gte = new Date(fromDate);
      if (toDate) where.createdAt.lte = new Date(toDate);
    }

    const expenses = await prisma.expense.findMany({ where, orderBy: { createdAt: "desc" } });
    return res.status(200).json({ success: true, data: expenses });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function updateExpense(req, res) {
  try {
    const { id } = req.params;
    const expense = await prisma.expense.findFirst({ where: { id, businessId: req.user.businessId } });
    if (!expense) return res.status(404).json({ success: false, message: "Expense not found" });

    const data = { ...req.body };
    if (data.amount != null) data.amount = parseFloat(data.amount);

    const updated = await prisma.expense.update({ where: { id }, data });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function deleteExpense(req, res) {
  try {
    const { id } = req.params;
    const expense = await prisma.expense.findFirst({ where: { id, businessId: req.user.businessId } });
    if (!expense) return res.status(404).json({ success: false, message: "Expense not found" });

    await prisma.expense.delete({ where: { id } });
    return res.status(200).json({ success: true, message: "Expense deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

module.exports = { createExpense, getExpenses, updateExpense, deleteExpense };