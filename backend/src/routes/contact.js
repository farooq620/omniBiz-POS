const express = require("express");
const superAdminAuth = require("../middleware/superAdminAuth");
const { contactLimiter } = require("../middleware/rateLimiter");
const {
  submitContactMessage, getContactMessages, updateContactMessageStatus,
} = require("../controllers/contactController");

const router = express.Router();

router.post("/", contactLimiter, submitContactMessage);
router.get("/", superAdminAuth, getContactMessages);
router.patch("/:id/status", superAdminAuth, updateContactMessageStatus);

module.exports = router;