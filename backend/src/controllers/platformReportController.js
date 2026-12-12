const prisma = require("../prisma");

async function getPlatformSalesReport(req, res) {
  try {
    const result = await prisma.sale.aggregate({ _sum: { total: true }, _count: true });
    return res.status(200).json({
      success: true,
      data: { totalPlatformRevenue: result._sum.total || 0, totalPlatformSales: result._count },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function getCategoryWiseBusinesses(req, res) {
  try {
    const businesses = await prisma.business.groupBy({
      by: ["category"],
      _count: { category: true },
    });
    return res.status(200).json({ success: true, data: businesses });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function getGrowthReport(req, res) {
  try {
    const { days = 30 } = req.query;
    const since = new Date();
    since.setDate(since.getDate() - parseInt(days));

    const businesses = await prisma.business.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true },
    });

    // Date ke hisaab se group karo
    const growthMap = {};
    businesses.forEach((b) => {
      const date = b.createdAt.toISOString().split("T")[0];
      growthMap[date] = (growthMap[date] || 0) + 1;
    });

    return res.status(200).json({ success: true, data: growthMap });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

module.exports = { getPlatformSalesReport, getCategoryWiseBusinesses, getGrowthReport };