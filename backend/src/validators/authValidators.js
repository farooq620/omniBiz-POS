const { body } = require("express-validator");

const emailField = body("email").trim().isEmail().withMessage("Valid email required").normalizeEmail();

const registerValidation = [
  body("businessName").trim().notEmpty().withMessage("Business name required").isLength({ max: 100 }),
  body("category").trim().notEmpty().withMessage("Category required"),
  body("name").trim().notEmpty().withMessage("Name required").isLength({ max: 100 }),
  emailField,
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters"),
];

const loginValidation = [
  emailField,
  body("password").notEmpty().withMessage("Password required"),
];

const otpValidation = [
  emailField,
  body("otp").trim().isLength({ min: 6, max: 6 }).withMessage("Code must be 6 digits").isNumeric(),
];

const emailOnlyValidation = [emailField];

const resetPasswordValidation = [
  emailField,
  body("otp").trim().isLength({ min: 6, max: 6 }).withMessage("Code must be 6 digits").isNumeric(),
  body("newPassword").isLength({ min: 8 }).withMessage("Password must be at least 8 characters"),
];

module.exports = {
  registerValidation, loginValidation, otpValidation,
  emailOnlyValidation, resetPasswordValidation,
};