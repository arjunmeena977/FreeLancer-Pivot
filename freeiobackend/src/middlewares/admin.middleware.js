export function requireAdminRole(allowedRoles = []) {
  return (req, res, next) => {
    const user = req.user || {};
    const userType = user.user_type || user.userType;
    const adminRole = user.admin_role || user.adminRole;

    if (!userType) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    if (userType !== "admin" && userType !== "subadmin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(adminRole)) {
      return res.status(403).json({ error: "Insufficient admin role" });
    }

    return next();
  };
}
