const express = require("express");
const auth = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");
const { createPurchase, getPurchases, getPurchaseById } = require("../controllers/purchaseController");

const router = express.Router();
router.use(auth);

router.post("/", roleCheck("owner", "admin"), createPurchase);
router.get("/", getPurchases);
router.get("/:id", getPurchaseById);

module.exports = router;