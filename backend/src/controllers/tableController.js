const prisma = require("../prisma");

// CREATE table
async function createTable(req, res) {
  try {
    const { number, capacity } = req.body;
    const businessId = req.user.businessId;

    if (!number) return res.status(400).json({ success: false, message: "Table number required" });

    const existing = await prisma.table.findFirst({ where: { businessId, number } });
    if (existing) return res.status(409).json({ success: false, message: "Table already exists" });

    const table = await prisma.table.create({
      data: { number, capacity: capacity ? parseInt(capacity) : null, businessId },
    });

    return res.status(201).json({ success: true, data: table });
  } catch (error) {
    console.error("Create Table Error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// GET all tables
async function getTables(req, res) {
  try {
    const businessId = req.user.businessId;
    const { status } = req.query;

    const where = { businessId };
    if (status) where.status = status;

    const tables = await prisma.table.findMany({ where, orderBy: { number: "asc" } });
    return res.status(200).json({ success: true, data: tables });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// GET single table (current order ke sath, agar occupied hai)
async function getTableById(req, res) {
  try {
    const { id } = req.params;
    const table = await prisma.table.findFirst({
      where: { id, businessId: req.user.businessId },
      include: {
        sales: {
          where: { paymentStatus: { in: ["unpaid", "partial"] } },
          include: { items: { include: { product: true } } },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });
    if (!table) return res.status(404).json({ success: false, message: "Table not found" });
    return res.status(200).json({ success: true, data: table });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// UPDATE table status (free / occupied / reserved)
async function updateTableStatus(req, res) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["free", "occupied", "reserved"].includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be: free, occupied, or reserved" });
    }

    const table = await prisma.table.findFirst({ where: { id, businessId: req.user.businessId } });
    if (!table) return res.status(404).json({ success: false, message: "Table not found" });

    const updated = await prisma.table.update({ where: { id }, data: { status } });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// UPDATE table (number/capacity)
async function updateTable(req, res) {
  try {
    const { id } = req.params;
    const { number, capacity } = req.body;

    const table = await prisma.table.findFirst({ where: { id, businessId: req.user.businessId } });
    if (!table) return res.status(404).json({ success: false, message: "Table not found" });

    const data = {};
    if (number) data.number = number;
    if (capacity != null) data.capacity = parseInt(capacity);

    const updated = await prisma.table.update({ where: { id }, data });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// DELETE table
async function deleteTable(req, res) {
  try {
    const { id } = req.params;
    const table = await prisma.table.findFirst({ where: { id, businessId: req.user.businessId } });
    if (!table) return res.status(404).json({ success: false, message: "Table not found" });

    await prisma.table.delete({ where: { id } });
    return res.status(200).json({ success: true, message: "Table deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

module.exports = {
  createTable, getTables, getTableById, updateTableStatus, updateTable, deleteTable,
};