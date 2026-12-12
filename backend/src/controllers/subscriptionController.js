const prisma = require("../prisma");

const { PLANS, isValidPlan, priceOf } = require("../config/plans");

async function getAllSubscriptions(req, res) {
  try {
    const businesses = await prisma.business.findMany({
      select: { id: true, name: true, subscriptionPlan: true, subscriptionExpiry: true, subscriptionPrice: true, status: true },
      orderBy: { subscriptionExpiry: "asc" },
    });
    return res.status(200).json({ success: true, data: businesses });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function updateSubscription(req, res) {
  try {
    const { id } = req.params;
    const { plan, expiryDate } = req.body;

    if (!isValidPlan(plan)) {
      return res.status(400).json({
        success: false,
        message: `plan must be one of: ${Object.keys(PLANS).join(", ")}`,
      });
    }

    const current = await prisma.business.findUnique({ where: { id } });
    if (!current) return res.status(404).json({ success: false, message: "Business not found" });

    const expiry = expiryDate ? new Date(expiryDate) : null;
    const data = {
      subscriptionPlan: plan,
      subscriptionExpiry: expiry,
      subscriptionPrice: priceOf(plan),
    };

    // Payment aa gayi aur nayi expiry aage ki hai, to expiry ki wajah se band hua business wapas chalu
    if (current.status === "suspended" && expiry && expiry > new Date()) {
      data.status = "active";
    }

    const business = await prisma.business.update({ where: { id }, data });

    await prisma.auditLog.create({
      data: {
        superAdminId: req.superAdmin.superAdminId,
        action: "UPDATE_SUBSCRIPTION",
        targetType: "Business",
        targetId: id,
        details: `Plan: ${plan}`,
      },
    });

    return res.status(200).json({ success: true, data: business });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function getRevenueReport(req, res) {
  try {
    const businesses = await prisma.business.findMany({
      where: { subscriptionPlan: { not: "trial" } },
      select: { subscriptionPlan: true, subscriptionPrice: true, status: true },
    });

    const totalMonthlyRevenue = businesses
      .filter((b) => b.status === "active")
      .reduce((sum, b) => sum + b.subscriptionPrice, 0);

    const byPlan = businesses.reduce((acc, b) => {
      acc[b.subscriptionPlan] = (acc[b.subscriptionPlan] || 0) + 1;
      return acc;
    }, {});

    return res.status(200).json({ success: true, data: { totalMonthlyRevenue, businessCountByPlan: byPlan } });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

module.exports = { getAllSubscriptions, updateSubscription, getRevenueReport };