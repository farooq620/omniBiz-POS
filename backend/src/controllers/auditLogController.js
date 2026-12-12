const prisma = require("../prisma");

async function getAuditLogs(req, res) {
  try {
    const { action, superAdminId } = req.query;
    const where = {};
    if (action) where.action = action;
    if (superAdminId) where.superAdminId = superAdminId;

    const logs = await prisma.auditLog.findMany({
      where,
      include: { superAdmin: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    return res.status(200).json({ success: true, data: logs });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

module.exports = { getAuditLogs };