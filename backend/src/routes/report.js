const express = require("express");
const auth = require("../middleware/auth");
const {
  getSalesReport, getProfitLossReport, getInventoryReport,
  exportSalesExcel, exportInventoryExcel,
} = require("../controllers/reportController");

const router = express.Router();
router.use(auth);

router.get("/sales", getSalesReport);
router.get("/profit-loss", getProfitLossReport);
router.get("/inventory", getInventoryReport);
router.get("/sales/export", exportSalesExcel);
router.get("/inventory/export", exportInventoryExcel);

module.exports = router;