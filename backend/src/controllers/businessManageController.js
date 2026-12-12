const prisma = require("../prisma");

async function logAction(superAdminId, action, targetType, targetId, details) {
  await prisma.auditLog.create({ data: { superAdminId, action, targetType, targetId, details } });
}

async function getAllBusinesses(req, res) {
  try {
    const { search, category, status } = req.query;
    const where = {};
    if (search) where.name = { contains: search, mode: "insensitive" };
    if (category) where.category = category;
    if (status) where.status = status;

    const businesses = await prisma.business.findMany({
      where,
      include: { users: { select: { id: true, name: true, email: true, role: true } } },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({ success: true, data: businesses });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function getBusinessDetail(req, res) {
  try {
    const { id } = req.params;
    const business = await prisma.business.findUnique({
      where: { id },
      include: {
        users: true,
        _count: { select: { sales: true, products: true, customers: true } },
      },
    });
    if (!business) return res.status(404).json({ success: false, message: "Business not found" });

    const salesSummary = await prisma.sale.aggregate({
      where: { businessId: id },
      _sum: { total: true },
      _count: true,
    });

    return res.status(200).json({
      success: true,
      data: { ...business, salesSummary: { totalRevenue: salesSummary._sum.total || 0, totalSales: salesSummary._count } },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function suspendBusiness(req, res) {
  try {
    const { id } = req.params;
    const business = await prisma.business.update({ where: { id }, data: { status: "suspended" } });
    await logAction(req.superAdmin.superAdminId, "SUSPEND_BUSINESS", "Business", id, `Suspended: ${business.name}`);
    return res.status(200).json({ success: true, message: "Business suspended", data: business });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function unsuspendBusiness(req, res) {
  try {
    const { id } = req.params;
    const business = await prisma.business.update({ where: { id }, data: { status: "active" } });
    await logAction(req.superAdmin.superAdminId, "UNSUSPEND_BUSINESS", "Business", id, `Unsuspended: ${business.name}`);
    return res.status(200).json({ success: true, message: "Business reactivated", data: business });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// Soft delete — business ko "deleted" status de dete hain, asal data delete nahi karte
async function softDeleteBusiness(req, res) {
  try {
    const { id } = req.params;
    const business = await prisma.business.update({ where: { id }, data: { status: "deleted" } });
    await logAction(req.superAdmin.superAdminId, "DELETE_BUSINESS", "Business", id, `Soft-deleted: ${business.name}`);
    return res.status(200).json({ success: true, message: "Business soft-deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// PERMANENT DELETE — sab data hamesha ke liye khatam (bohot khatarnak, wapas nahi aa sakta)
async function hardDeleteBusiness(req, res) {
  try {
    const { id } = req.params;
    const { confirmName } = req.body;   // safety ke liye business ka naam type karwate hain

    const business = await prisma.business.findUnique({ where: { id } });
    if (!business) return res.status(404).json({ success: false, message: "Business not found" });

    // Safety check: business ka exact naam type karna zaroori (galti se delete na ho jaye)
    if (confirmName !== business.name) {
      return res.status(400).json({
        success: false,
        message: `Confirmation failed. Type the exact business name: "${business.name}"`,
      });
    }

    await prisma.$transaction(async (tx) => {
      // Sale/Purchase items pehle (foreign key dependency ki wajah se)
      const sales = await tx.sale.findMany({ where: { businessId: id }, select: { id: true } });
      const saleIds = sales.map((s) => s.id);
      await tx.saleItem.deleteMany({ where: { saleId: { in: saleIds } } });

      const purchases = await tx.purchase.findMany({ where: { businessId: id }, select: { id: true } });
      const purchaseIds = purchases.map((p) => p.id);
      await tx.purchaseItem.deleteMany({ where: { purchaseId: { in: purchaseIds } } });

      // Ab parent records delete karo
      await tx.sale.deleteMany({ where: { businessId: id } });
      await tx.purchase.deleteMany({ where: { businessId: id } });
      await tx.session.deleteMany({ where: { businessId: id } });
      await tx.product.deleteMany({ where: { businessId: id } });
      await tx.category.deleteMany({ where: { businessId: id } });
      await tx.customer.deleteMany({ where: { businessId: id } });
      await tx.table.deleteMany({ where: { businessId: id } });
      await tx.supplier.deleteMany({ where: { businessId: id } });
      await tx.expense.deleteMany({ where: { businessId: id } });
      await tx.user.deleteMany({ where: { businessId: id } });

      // Sab se end mein business khud delete karo
      await tx.business.delete({ where: { id } });
    });

    await logAction(req.superAdmin.superAdminId, "HARD_DELETE_BUSINESS", "Business", id, `Permanently deleted: ${business.name}`);

    return res.status(200).json({ success: true, message: `"${business.name}" permanently deleted. Sab data khatam ho gaya.` });
  } catch (error) {
    console.error("Hard Delete Business Error:", error);
    return res.status(500).json({ success: false, message: "Server error while deleting" });
  }
}

module.exports = { getAllBusinesses, getBusinessDetail, suspendBusiness, unsuspendBusiness, softDeleteBusiness, hardDeleteBusiness };