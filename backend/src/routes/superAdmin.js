const express = require("express");
const superAdminAuth = require("../middleware/superAdminAuth");

const { createSuperAdmin, loginSuperAdmin } = require("../controllers/superAdminAuthController");
const { getDashboardOverview } = require("../controllers/dashboardController");
const {
  getAllBusinesses, getBusinessDetail, suspendBusiness, unsuspendBusiness, softDeleteBusiness, hardDeleteBusiness
} = require("../controllers/businessManageController");
const { getAllUsers, getUserLoginHistory, blockUser, unblockUser } = require("../controllers/userManageController");
const { getActiveSessions, forceLogoutSession } = require("../controllers/sessionController");
const { getAllSubscriptions, updateSubscription, getRevenueReport } = require("../controllers/subscriptionController");
const { getSystemHealth, healthCheck } = require("../controllers/systemHealthController");
const { getPlatformSalesReport, getCategoryWiseBusinesses, getGrowthReport } = require("../controllers/platformReportController");
const { getAuditLogs } = require("../controllers/auditLogController");

const router = express.Router();

// Public (auth ki zaroorat nahi)
router.post("/setup", createSuperAdmin);   // sirf pehli dafa chalana hai
router.post("/login", loginSuperAdmin);
router.get("/health", healthCheck);        // monitoring tools ke liye public

// Protected — sab superAdminAuth ke peeche
router.use(superAdminAuth);
router.delete("/businesses/:id/permanent", hardDeleteBusiness);

router.get("/dashboard", getDashboardOverview);

router.get("/businesses", getAllBusinesses);
router.get("/businesses/:id", getBusinessDetail);
router.patch("/businesses/:id/suspend", suspendBusiness);
router.patch("/businesses/:id/unsuspend", unsuspendBusiness);
router.delete("/businesses/:id", softDeleteBusiness);

router.get("/users", getAllUsers);
router.get("/users/:id/login-history", getUserLoginHistory);
router.patch("/users/:id/block", blockUser);
router.patch("/users/:id/unblock", unblockUser);

router.get("/sessions", getActiveSessions);
router.post("/sessions/:id/force-logout", forceLogoutSession);

router.get("/subscriptions", getAllSubscriptions);
router.patch("/subscriptions/:id", updateSubscription);
router.get("/subscriptions/revenue", getRevenueReport);

router.get("/system-health", getSystemHealth);

router.get("/reports/platform-sales", getPlatformSalesReport);
router.get("/reports/category-wise", getCategoryWiseBusinesses);
router.get("/reports/growth", getGrowthReport);

router.get("/audit-logs", getAuditLogs);

module.exports = router;