// Specific permission check karta hai (roleCheck se alag — ye granular control deta hai)
function permissionCheck(...requiredPermissions) {
  return (req, res, next) => {
    // Owner ko hamesha sab permissions automatically milti hain
    if (req.user.role === "owner") return next();

    const userPermissions = req.user.permissions || [];
    const hasPermission = requiredPermissions.some((p) => userPermissions.includes(p));

    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required permission: ${requiredPermissions.join(" or ")}`,
      });
    }
    next();
  };
}

module.exports = permissionCheck;