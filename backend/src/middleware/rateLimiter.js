const rateLimit = require("express-rate-limit");

// Login/Register par strict limit (brute-force se bachav)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15 minute
  max: 10,                     // is waqt mein max 10 attempts
  message: { success: false, message: "Bohot zyada attempts. 15 minute baad dobara try karein." },
  standardHeaders: true,
  legacyHeaders: false,
});

// OTP endpoints par bhi limit (spam se bachav)
const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  message: { success: false, message: "Bohot zyada OTP requests. 10 minute baad try karein." },
});

// General API limit (poore server ko protect karta hai)
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: { success: false, message: "Bohot zyada requests. Thodi der baad try karein." },
});

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { success: false, message: "Too many messages. Please try again later." },
});

module.exports = { authLimiter, otpLimiter, generalLimiter, contactLimiter };