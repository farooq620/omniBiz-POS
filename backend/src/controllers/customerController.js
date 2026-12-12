const prisma = require("../prisma");

async function createCustomer(req, res) {
  try {
    const { name, phone, email, address } = req.body;
    if (!name) return res.status(400).json({ success: false, message: "Name required" });

    const customer = await prisma.customer.create({
      data: { name, phone, email, address, businessId: req.user.businessId },
    });
    return res.status(201).json({ success: true, data: customer });
  } catch (error) {
    console.error("Create Customer Error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function getCustomers(req, res) {
  try {
    const { search } = req.query;
    const where = { businessId: req.user.businessId };
    if (search) where.name = { contains: search, mode: "insensitive" };

    const customers = await prisma.customer.findMany({ where, orderBy: { createdAt: "desc" } });
    return res.status(200).json({ success: true, data: customers });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function getCustomerById(req, res) {
  try {
    const { id } = req.params;
    const customer = await prisma.customer.findFirst({
      where: { id, businessId: req.user.businessId },
      include: { sales: { include: { items: true } } },
    });
    if (!customer) return res.status(404).json({ success: false, message: "Customer not found" });
    return res.status(200).json({ success: true, data: customer });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function updateCustomer(req, res) {
  try {
    const { id } = req.params;
    const customer = await prisma.customer.findFirst({ where: { id, businessId: req.user.businessId } });
    if (!customer) return res.status(404).json({ success: false, message: "Customer not found" });

    const updated = await prisma.customer.update({ where: { id }, data: req.body });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function deleteCustomer(req, res) {
  try {
    const { id } = req.params;
    const customer = await prisma.customer.findFirst({ where: { id, businessId: req.user.businessId } });
    if (!customer) return res.status(404).json({ success: false, message: "Customer not found" });

    await prisma.customer.delete({ where: { id } });
    return res.status(200).json({ success: true, message: "Customer deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

module.exports = { createCustomer, getCustomers, getCustomerById, updateCustomer, deleteCustomer };