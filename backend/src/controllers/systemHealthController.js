const prisma = require("../prisma");

async function getSystemHealth(req, res) {
  try {
    // Table-wise row counts
    const [businessCount, userCount, productCount, saleCount, sessionCount] = await Promise.all([
      prisma.business.count(),
      prisma.user.count(),
      prisma.product.count(),
      prisma.sale.count(),
      prisma.session.count({ where: { isActive: true } }),
    ]);

    // Postgres se DB size nikalo (raw query)
    const dbSizeResult = await prisma.$queryRaw`SELECT pg_size_pretty(pg_database_size(current_database())) as size`;

    return res.status(200).json({
      success: true,
      data: {
        serverUptimeSeconds: process.uptime(),
        databaseSize: dbSizeResult[0]?.size || "unknown",
        rowCounts: { businessCount, userCount, productCount, saleCount },
        activeDbConnections: sessionCount, // approximation via active sessions
      },
    });
  } catch (error) {
    console.error("System Health Error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// Simple health-check endpoint (public, no auth — monitoring tools ke liye)
async function healthCheck(req, res) {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({ success: true, status: "healthy", uptime: process.uptime() });
  } catch (error) {
    return res.status(503).json({ success: false, status: "unhealthy" });
  }
}

module.exports = { getSystemHealth, healthCheck };