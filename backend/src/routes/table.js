const express = require("express");
const auth = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");
const {
  createTable, getTables, getTableById, updateTableStatus, updateTable, deleteTable,
} = require("../controllers/tableController");

const router = express.Router();
router.use(auth);

router.post("/", roleCheck("owner", "admin"), createTable);
router.get("/", getTables);
router.get("/:id", getTableById);
router.patch("/:id/status", updateTableStatus);
router.put("/:id", roleCheck("owner", "admin"), updateTable);
router.delete("/:id", roleCheck("owner", "admin"), deleteTable);

module.exports = router;