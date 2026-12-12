const prisma = require("../prisma");

// Active sessions ki live list
async function getActiveSessions(req, res) {
  try {
    const sessions = await prisma.session.findMany({
      where: { isActive: true },
      include: {
        user: { select: { name: true, email: true, role: true } },
      },
      orderBy: { lastActiveAt: "desc" },
    });

    // Business name bhi sath mein daal do
    const businessIds = [...new Set(sessions.map((s) => s.businessId))];
    const businesses = await prisma.business.findMany({ where: { id: { in: businessIds } }, select: { id: true, name: true } });
    const bizMap = Object.fromEntries(businesses.map((b) => [b.id, b.name]));

    const result = sessions.map((s) => ({ ...s, businessName: bizMap[s.businessId] }));

    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// Force logout — session inactive mark karo
async function forceLogoutSession(req, res) {
  try {
    const { id } = req.params;
    const session = await prisma.session.update({
      where: { id },
      data: { isActive: false, loggedOutAt: new Date() },
    });

    await prisma.auditLog.create({
      data: { superAdminId: req.superAdmin.superAdminId, action: "FORCE_LOGOUT", targetType: "Session", targetId: id },
    });

    return res.status(200).json({ success: true, message: "Session terminated", data: session });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

module.exports = { getActiveSessions, forceLogoutSession };