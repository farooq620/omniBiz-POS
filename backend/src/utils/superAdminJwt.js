const jwt = require("jsonwebtoken");

function generateSuperAdminToken(payload) {
  return jwt.sign({ ...payload, role: "superadmin" }, process.env.JWT_ACCESS_SECRET, { expiresIn: "8h" });
}

function verifySuperAdminToken(token) {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
}

module.exports = { generateSuperAdminToken, verifySuperAdminToken };