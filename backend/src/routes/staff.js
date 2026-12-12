const express = require("express");
const auth = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");
const {
  createStaff, getStaff, getStaffById, updateStaff,
  updateStaffPermissions, toggleStaffActive, deleteStaff, getAvailablePermissions,
} = require("../controllers/staffController");

const router = express.Router();
router.use(auth);

router.get("/permissions-list", getAvailablePermissions);   // koi bhi logged-in user dekh sakta hai

// Sirf owner/admin staff manage kar sake
router.post("/", roleCheck("owner", "admin"), createStaff);
router.get("/", roleCheck("owner", "admin"), getStaff);
router.get("/:id", roleCheck("owner", "admin"), getStaffById);
router.put("/:id", roleCheck("owner", "admin"), updateStaff);
router.patch("/:id/permissions", roleCheck("owner", "admin"), updateStaffPermissions);
router.patch("/:id/toggle-active", roleCheck("owner", "admin"), toggleStaffActive);
router.delete("/:id", roleCheck("owner", "admin"), deleteStaff);

module.exports = router;