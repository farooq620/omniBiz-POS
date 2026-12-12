const { verifySuperAdminToken } = require("../utils/superAdminJwt");

function superAdminAuth(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ success: false, message: "No token provided" });

  try {
    const decoded = verifySuperAdminToken(token);
    if (decoded.role !== "superadmin") {
      return res.status(403).json({ success: false, message: "Super admin access only" });
    }
    req.superAdmin = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ success: false, message: "Invalid or expired token" });
  }
}

module.exports = superAdminAuth;