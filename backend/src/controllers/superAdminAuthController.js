const bcrypt = require("bcryptjs");
const prisma = require("../prisma");
const { generateSuperAdminToken } = require("../utils/superAdminJwt");

// Ye endpoint sirf ek dafa manually chalana hai (pehla super-admin banane ke liye), phir hata dena ya protect kar dena
async function createSuperAdmin(req, res) {
  try {
    const { name, email, password, setupKey } = req.body;

    // Extra security: sirf sahi setupKey ke sath hi naya super-admin ban sake
    if (setupKey !== process.env.SUPER_ADMIN_SETUP_KEY) {
      return res.status(403).json({ success: false, message: "Invalid setup key" });
    }

    const existing = await prisma.superAdmin.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ success: false, message: "Super admin already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const superAdmin = await prisma.superAdmin.create({ data: { name, email, password: hashedPassword } });

    return res.status(201).json({ success: true, data: { id: superAdmin.id, email: superAdmin.email } });
  } catch (error) {
    console.error("Create SuperAdmin Error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

async function loginSuperAdmin(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: "Email and password required" });

    const superAdmin = await prisma.superAdmin.findUnique({ where: { email } });
    if (!superAdmin) return res.status(401).json({ success: false, message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, superAdmin.password);
    if (!isMatch) return res.status(401).json({ success: false, message: "Invalid credentials" });

    const token = generateSuperAdminToken({ superAdminId: superAdmin.id, email: superAdmin.email });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: { superAdmin: { id: superAdmin.id, name: superAdmin.name, email: superAdmin.email }, accessToken: token },
    });
  } catch (error) {
    console.error("SuperAdmin Login Error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

module.exports = { createSuperAdmin, loginSuperAdmin };