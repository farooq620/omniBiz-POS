const bcrypt = require("bcryptjs");
const prisma = require("../prisma");

const AVAILABLE_PERMISSIONS = [
  "manage_products", "manage_categories", "create_sales", "view_reports",
  "manage_customers", "manage_expenses", "manage_purchases", "manage_staff",
];

// CREATE staff — owner/admin naya employee banata hai
async function createStaff(req, res) {
  try {
    const { name, email, password, role, permissions } = req.body;
    const businessId = req.user.businessId;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "name, email, password required" });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ success: false, message: "Email already in use" });

    // Invalid permissions filter kar do
    const validPermissions = (permissions || []).filter((p) => AVAILABLE_PERMISSIONS.includes(p));

    const hashedPassword = await bcrypt.hash(password, 10);

    const staff = await prisma.user.create({
      data: {
        name, email, password: hashedPassword,
        role: role || "staff",              // owner staff ko "staff" ya "admin" bana sakta hai
        businessId,
        isVerified: true,                    // staff ko OTP verify karne ki zaroorat nahi, owner khud bana raha hai
        approvalStatus: "APPROVED",          // staff ko admin-approval ki zaroorat nahi
        permissions: validPermissions,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Staff account created",
      data: { id: staff.id, name: staff.name, email: staff.email, role: staff.role, permissions: staff.permissions },
    });
  } catch (error) {
    console.error("Create Staff Error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// GET all staff (business-scoped)
async function getStaff(req, res) {
  try {
    const businessId = req.user.businessId;
    const staff = await prisma.user.findMany({
      where: { businessId, role: { not: "owner" } },   // owner khud ki list mein nahi dikhega
      select: {
        id: true, name: true, email: true, role: true, permissions: true,
        isActive: true, isBlocked: true, createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
    return res.status(200).json({ success: true, data: staff });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// GET single staff detail
async function getStaffById(req, res) {
  try {
    const { id } = req.params;
    const staff = await prisma.user.findFirst({
      where: { id, businessId: req.user.businessId },
      select: { id: true, name: true, email: true, role: true, permissions: true, isActive: true, createdAt: true },
    });
    if (!staff) return res.status(404).json({ success: false, message: "Staff not found" });
    return res.status(200).json({ success: true, data: staff });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// UPDATE staff (naam, role)
async function updateStaff(req, res) {
  try {
    const { id } = req.params;
    const { name, role } = req.body;
    const businessId = req.user.businessId;

    const staff = await prisma.user.findFirst({ where: { id, businessId } });
    if (!staff) return res.status(404).json({ success: false, message: "Staff not found" });
    if (staff.role === "owner") return res.status(403).json({ success: false, message: "Owner ka role change nahi ho sakta" });

    const data = {};
    if (name) data.name = name;
    if (role) data.role = role;

    const updated = await prisma.user.update({ where: { id }, data });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// UPDATE PERMISSIONS — sirf permissions change karna
async function updateStaffPermissions(req, res) {
  try {
    const { id } = req.params;
    const { permissions } = req.body;
    const businessId = req.user.businessId;

    if (!Array.isArray(permissions)) {
      return res.status(400).json({ success: false, message: "permissions must be an array" });
    }

    const staff = await prisma.user.findFirst({ where: { id, businessId } });
    if (!staff) return res.status(404).json({ success: false, message: "Staff not found" });
    if (staff.role === "owner") return res.status(403).json({ success: false, message: "Owner ko hamesha sab permissions milti hain" });

    const validPermissions = permissions.filter((p) => AVAILABLE_PERMISSIONS.includes(p));

    const updated = await prisma.user.update({
      where: { id },
      data: { permissions: validPermissions },
    });

    return res.status(200).json({ success: true, data: { id: updated.id, permissions: updated.permissions } });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// ACTIVATE/DEACTIVATE staff (business owner ke through — superadmin ke "block" se alag)
async function toggleStaffActive(req, res) {
  try {
    const { id } = req.params;
    const businessId = req.user.businessId;

    const staff = await prisma.user.findFirst({ where: { id, businessId } });
    if (!staff) return res.status(404).json({ success: false, message: "Staff not found" });
    if (staff.role === "owner") return res.status(403).json({ success: false, message: "Owner ko deactivate nahi kar sakte" });

    const updated = await prisma.user.update({ where: { id }, data: { isActive: !staff.isActive } });
    return res.status(200).json({ success: true, data: { id: updated.id, isActive: updated.isActive } });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// DELETE staff
async function deleteStaff(req, res) {
  try {
    const { id } = req.params;
    const businessId = req.user.businessId;

    const staff = await prisma.user.findFirst({ where: { id, businessId } });
    if (!staff) return res.status(404).json({ success: false, message: "Staff not found" });
    if (staff.role === "owner") return res.status(403).json({ success: false, message: "Owner delete nahi ho sakta" });

    await prisma.user.delete({ where: { id } });
    return res.status(200).json({ success: true, message: "Staff removed" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// GET available permissions list (frontend dropdown ke liye)
async function getAvailablePermissions(req, res) {
  return res.status(200).json({ success: true, data: AVAILABLE_PERMISSIONS });
}

module.exports = {
  createStaff, getStaff, getStaffById, updateStaff,
  updateStaffPermissions, toggleStaffActive, deleteStaff, getAvailablePermissions,
};