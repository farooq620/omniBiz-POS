const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const prisma = require("../prisma");
const { getCurrencyFromCountry } = require("../utils/currency");
const { getSupportedCountries } = require("../utils/currency");
const { trialExpiryFromNow } = require("../config/plans");

const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require("../utils/jwt");
const { generateOTP } = require("../utils/otp");
const { sendOTPEmail, sendAdminApprovalEmail, sendApprovalResultEmail } = require("../utils/email");

const isProd = process.env.NODE_ENV === "production";

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? "none" : "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};
// 1. REGISTER
async function register(req, res) {
  try {
    const { businessName, category, name, email, password, country, currency } = req.body;
    if (!businessName || !category || !name || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ success: false, message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = generateOTP();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Country ke hisaab se currency set karo (agar "OTHER" ho to manual currency use hogi)
    const finalCountry = country || "PK";
    const finalCurrency = getCurrencyFromCountry(finalCountry, currency);

    const business = await prisma.business.create({
      data: { name: businessName, category, country: finalCountry, currency: finalCurrency },
    });

    const user = await prisma.user.create({
      data: {
        name, email, password: hashedPassword, role: "owner", businessId: business.id,
        isVerified: false, otpCode: otp, otpExpiresAt, otpPurpose: "VERIFY_EMAIL",
      },
    });

    await sendOTPEmail(email, otp);

    return res.status(201).json({
      success: true,
      message: "Account created. Verification code bheja gaya hai.",
      data: { userId: user.id, email: user.email, currency: finalCurrency },
    });
  } catch (error) {
    console.error("Register Error:", error);
    return res.status(500).json({ success: false, message: "Server error during registration" });
  }
}

// 2. VERIFY OTP → account PENDING approval mein jata hai
async function verifyOTP(req, res) {
  try {
    const { email, otp } = req.body;
    const user = await prisma.user.findUnique({ where: { email }, include: { business: true } });

    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (user.isVerified) return res.status(400).json({ success: false, message: "Already verified" });
    if (user.otpCode !== otp || new Date() > user.otpExpiresAt) {
      return res.status(400).json({ success: false, message: "Invalid or expired code" });
    }

    const approvalToken = crypto.randomBytes(24).toString("hex");

    await prisma.user.update({
      where: { email },
      data: {
        isVerified: true, otpCode: null, otpExpiresAt: null, otpPurpose: null,
        approvalStatus: "PENDING", approvalToken,
      },
    });

    await sendAdminApprovalEmail(user.business.name, user.name, user.email, approvalToken);

    return res.status(200).json({
      success: true,
      message: "Email verified. Your account is under review. Aapko approve hone ke baad email milega.",
      data: { status: "PENDING_APPROVAL" },
    });
  } catch (error) {
    console.error("Verify OTP Error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// 3. RESEND OTP
async function resendOTP(req, res) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: "Email required" });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (user.isVerified) return res.status(400).json({ success: false, message: "Already verified" });

    const otp = generateOTP();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.user.update({
      where: { email },
      data: { otpCode: otp, otpExpiresAt, otpPurpose: "VERIFY_EMAIL" },
    });

    await sendOTPEmail(email, otp);
    return res.status(200).json({ success: true, message: "New verification code sent" });
  } catch (error) {
    console.error("Resend OTP Error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// 4. LOGIN → verified + approved dono zaroori
async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password required" });
    }

    const user = await prisma.user.findUnique({ where: { email }, include: { business: true } });
    if (!user) return res.status(401).json({ success: false, message: "Invalid email or password" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ success: false, message: "Invalid email or password" });

    if (!user.isVerified) {
      return res.status(403).json({ success: false, message: "Email not verified" });
    }
    if (user.isBlocked || !user.isActive) {
      return res.status(403).json({ success: false, message: "Your account has been blocked. Contact support." });
    }

    if (user.business.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your subscription has expired or your account has been suspended. Please contact support.",
      });
    }

    if (user.business.status === "suspended") {
      return res.status(403).json({
        success: false,
        message: "Your subscription has expired or your account has been suspended. Please contact support.",
      });
    }


    if (user.approvalStatus === "PENDING") {
      return res.status(403).json({ success: false, message: "Your account is under review. Please wait for approval." });
    }
    if (user.approvalStatus === "REJECTED") {
      return res.status(403).json({ success: false, message: "Your account request was rejected." });
    }

    const payload = { userId: user.id, businessId: user.businessId, role: user.role, permissions: user.permissions };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);
    res.cookie("refreshToken", refreshToken, REFRESH_COOKIE_OPTIONS);

    // Session record banao (login history ke liye)
    await prisma.session.create({
      data: {
        userId: user.id,
        businessId: user.businessId,
        ipAddress: req.ip,
        device: req.headers["user-agent"] || "unknown",
      },
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        business: {
          id: user.business.id,
          name: user.business.name,
          category: user.business.category,
          currency: user.business.currency,
        },
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          permissions: user.permissions,
        },
        accessToken,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ success: false, message: "Server error during login" });
  }
}

// 5. FORGOT PASSWORD
async function forgotPassword(req, res) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: "Email required" });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(200).json({ success: true, message: "If this email exists, a reset code has been sent" });
    }

    const otp = generateOTP();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.user.update({
      where: { email },
      data: { otpCode: otp, otpExpiresAt, otpPurpose: "RESET_PASSWORD" },
    });

    await sendOTPEmail(email, otp);
    return res.status(200).json({ success: true, message: "If this email exists, a reset code has been sent" });
  } catch (error) {
    console.error("Forgot Password Error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// 6. RESET PASSWORD
async function resetPassword(req, res) {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword) {
      return res.status(400).json({ success: false, message: "Email, otp and newPassword required" });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.otpPurpose !== "RESET_PASSWORD") {
      return res.status(400).json({ success: false, message: "Invalid request" });
    }
    if (user.otpCode !== otp || new Date() > user.otpExpiresAt) {
      return res.status(400).json({ success: false, message: "Invalid or expired code" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { email },
      data: { password: hashedPassword, otpCode: null, otpExpiresAt: null, otpPurpose: null },
    });

    return res.status(200).json({ success: true, message: "Password reset successful" });
  } catch (error) {
    console.error("Reset Password Error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// 7. REFRESH TOKEN
async function refreshAccessToken(req, res) {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ success: false, message: "No refresh token" });

    const decoded = verifyRefreshToken(token);

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: { business: true },
    });

    if (!user || user.isBlocked || !user.isActive || user.business.status !== "active") {
      res.clearCookie("refreshToken", REFRESH_COOKIE_OPTIONS);
      return res.status(403).json({ success: false, message: "Account is not active" });
    }

    const newAccessToken = generateAccessToken({
      userId: user.id,
      businessId: user.businessId,
      role: user.role,
      permissions: user.permissions,
    });

    return res.status(200).json({ success: true, data: { accessToken: newAccessToken } });
  } catch (error) {
    return res.status(403).json({ success: false, message: "Invalid or expired refresh token" });
  }
}

// 8. LOGOUT
async function logout(req, res) {
  res.clearCookie("refreshToken", REFRESH_COOKIE_OPTIONS);
  return res.status(200).json({ success: true, message: "Logged out" });
}

// 9. APPROVE via email link (one-click, browser mein khulta hai)
async function approveViaLink(req, res) {
  try {
    const { token } = req.params;
    const user = await prisma.user.findUnique({ where: { approvalToken: token } });
    if (!user) return res.status(404).send("<h2>Invalid or already used link</h2>");

    await prisma.user.update({
      where: { id: user.id },
      data: { approvalStatus: "APPROVED", approvalToken: null },
    });
    // Trial ki ginti approve hone se shuru (sirf jab expiry abhi set na ho)
    await prisma.business.updateMany({
      where: { id: user.businessId, subscriptionExpiry: null },
      data: { subscriptionExpiry: trialExpiryFromNow() },
    });

    await sendApprovalResultEmail(user.email, true);
    return res.send("<h2>✅ Account approved successfully.</h2>");
  } catch (error) {
    return res.status(500).send("<h2>Server error</h2>");
  }
}

// 10. REJECT via email link
async function rejectViaLink(req, res) {
  try {
    const { token } = req.params;
    const user = await prisma.user.findUnique({ where: { approvalToken: token } });
    if (!user) return res.status(404).send("<h2>Invalid or already used link</h2>");

    await prisma.user.update({
      where: { id: user.id },
      data: { approvalStatus: "REJECTED", approvalToken: null },
    });

    await sendApprovalResultEmail(user.email, false);
    return res.send("<h2>❌ Account rejected.</h2>");
  } catch (error) {
    return res.status(500).send("<h2>Server error</h2>");
  }
}

// 11. Postman se pending list
async function getPendingAccounts(req, res) {
  try {
    const pending = await prisma.user.findMany({
      where: { approvalStatus: "PENDING", isVerified: true },
      include: { business: true },
      orderBy: { createdAt: "desc" },
    });
    return res.status(200).json({ success: true, data: pending });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// 12. Postman se approve
async function approveByAdmin(req, res) {
  try {
    const { userId } = req.params;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    await prisma.user.update({ where: { id: userId }, data: { approvalStatus: "APPROVED", approvalToken: null } });
    // Trial ki ginti approve hone se shuru (sirf jab expiry abhi set na ho)
    await prisma.business.updateMany({
      where: { id: user.businessId, subscriptionExpiry: null },
      data: { subscriptionExpiry: trialExpiryFromNow() },
    });
    await sendApprovalResultEmail(user.email, true);
    return res.status(200).json({ success: true, message: "Account approved" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// 13. Postman se reject
async function rejectByAdmin(req, res) {
  try {
    const { userId } = req.params;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    await prisma.user.update({ where: { id: userId }, data: { approvalStatus: "REJECTED", approvalToken: null } });
    await sendApprovalResultEmail(user.email, false);
    return res.status(200).json({ success: true, message: "Account rejected" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function getCountriesList(req, res) {
  return res.status(200).json({ success: true, data: getSupportedCountries() });
}

module.exports = {
  register, verifyOTP, resendOTP, login,
  forgotPassword, resetPassword, refreshAccessToken, logout,
  approveViaLink, rejectViaLink, getCountriesList,
  getPendingAccounts, approveByAdmin, rejectByAdmin,
};