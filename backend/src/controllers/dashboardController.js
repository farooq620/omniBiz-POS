const prisma = require("../prisma");

async function getDashboardOverview(req, res) {
  try {
    const totalBusinesses = await prisma.business.count();
    const activeBusinesses = await prisma.business.count({ where: { status: "active" } });
    const suspendedBusinesses = await prisma.business.count({ where: { status: "suspended" } });
    const totalUsers = await prisma.user.count();
    const currentlyOnline = await prisma.session.count({ where: { isActive: true } });

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const newRegistrationsToday = await prisma.business.count({ where: { createdAt: { gte: startOfToday } } });

    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - 7);
    const newRegistrationsThisWeek = await prisma.business.count({ where: { createdAt: { gte: startOfWeek } } });

    return res.status(200).json({
      success: true,
      data: {
        totalBusinesses, activeBusinesses, suspendedBusinesses,
        totalUsers, currentlyOnline,
        newRegistrationsToday, newRegistrationsThisWeek,
      },
    });
  } catch (error) {
    console.error("Dashboard Overview Error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

module.exports = { getDashboardOverview };