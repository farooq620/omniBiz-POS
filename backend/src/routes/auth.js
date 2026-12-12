const express = require("express");
const { authLimiter, otpLimiter } = require("../middleware/rateLimiter");
const validate = require("../middleware/validate");
const {
  registerValidation, loginValidation, otpValidation,
  emailOnlyValidation, resetPasswordValidation,
} = require("../validators/authValidators");

const {
  register, verifyOTP, resendOTP, login,
  forgotPassword, resetPassword, refreshAccessToken, logout,
  approveViaLink, rejectViaLink, getCountriesList,
  getPendingAccounts, approveByAdmin, rejectByAdmin,
} = require("../controllers/authController");
const superAdminAuth = require("../middleware/superAdminAuth");

const router = express.Router();

router.post("/register", authLimiter, registerValidation, validate, register);
router.get("/countries", getCountriesList);
router.post("/verify-otp", otpLimiter, otpValidation, validate, verifyOTP);
router.post("/login", authLimiter, loginValidation, validate, login);
router.post("/refresh", refreshAccessToken);
router.post("/logout", logout);

router.post("/resend-otp", otpLimiter, emailOnlyValidation, validate, resendOTP);
router.post("/forgot-password", authLimiter, emailOnlyValidation, validate, forgotPassword);
router.post("/reset-password", authLimiter, resetPasswordValidation, validate, resetPassword);

router.get("/approve/:token", approveViaLink);
router.get("/reject/:token", rejectViaLink);

router.get("/pending", superAdminAuth, getPendingAccounts);
router.post("/approve-user/:userId", superAdminAuth, approveByAdmin);
router.post("/reject-user/:userId", superAdminAuth, rejectByAdmin);

module.exports = router;