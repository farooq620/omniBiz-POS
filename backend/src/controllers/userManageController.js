const prisma = require("../prisma");

async function getAllUsers(req, res) {
  try {
    const { search, role, businessId } = req.query;
    const where = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }
    if (role) where.role = role;
    if (businessId) where.businessId = businessId;

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true, name: true, email: true, role: true, isVerified: true, isBlocked: true,
        approvalStatus: true, createdAt: true,
        business: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({ success: true, data: users });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function getUserLoginHistory(req, res) {
  try {
    const { id } = req.params;
    const sessions = await prisma.session.findMany({
      where: { userId: id },
      orderBy: { loginAt: "desc" },
      take: 50,
    });
    return res.status(200).json({ success: true, data: sessions });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function blockUser(req, res) {
  try {
    const { id } = req.params;
    const user = await prisma.user.update({ where: { id }, data: { isBlocked: true } });
    await prisma.auditLog.create({
      data: { superAdminId: req.superAdmin.superAdminId, action: "BLOCK_USER", targetType: "User", targetId: id, details: user.email },
    });
    return res.status(200).json({ success: true, message: "User blocked" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function unblockUser(req, res) {
  try {
    const { id } = req.params;
    const user = await prisma.user.update({ where: { id }, data: { isBlocked: false } });
    await prisma.auditLog.create({
      data: { superAdminId: req.superAdmin.superAdminId, action: "UNBLOCK_USER", targetType: "User", targetId: id, details: user.email },
    });
    return res.status(200).json({ success: true, message: "User unblocked" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

module.exports = { getAllUsers, getUserLoginHistory, blockUser, unblockUser };