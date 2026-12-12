const express = require("express");
const auth = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");
const {
  createCategory, getCategories, updateCategory, deleteCategory,
} = require("../controllers/categoryController");

const router = express.Router();
router.use(auth);

router.post("/", roleCheck("owner", "admin"), createCategory);
router.get("/", getCategories);
router.put("/:id", roleCheck("owner", "admin"), updateCategory);
router.delete("/:id", roleCheck("owner", "admin"), deleteCategory);

module.exports = router;