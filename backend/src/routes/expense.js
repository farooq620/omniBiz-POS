const express = require("express");
const auth = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");
const {
  createExpense, getExpenses, updateExpense, deleteExpense,
} = require("../controllers/expenseController");

const router = express.Router();
router.use(auth);

router.post("/", roleCheck("owner", "admin"), createExpense);
router.get("/", getExpenses);
router.put("/:id", roleCheck("owner", "admin"), updateExpense);
router.delete("/:id", roleCheck("owner", "admin"), deleteExpense);

module.exports = router;