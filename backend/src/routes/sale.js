const express = require("express");
const auth = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");
const { createSale, getSales, getSaleById, cancelSale, printCustomerBill, printKitchenToken, updateOrderStatus } = require("../controllers/saleController");

const router = express.Router();
router.use(auth);

router.post("/", createSale);
router.get("/", getSales);
router.get("/:id", getSaleById);
router.delete("/:id", roleCheck("owner", "admin"), cancelSale);

router.get("/:id/bill", printCustomerBill);
router.get("/:id/kitchen-token", printKitchenToken);
router.patch("/:id/order-status", updateOrderStatus);

module.exports = router;