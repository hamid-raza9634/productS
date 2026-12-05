const jwt = require("jsonwebtoken");

function protect(req, res, next) {
  const header = req.headers.authorization || "";
  const parts = header.split(" ");

  if (parts.length !== 2 || parts[0] !== "Bearer") {
    return res.status(401).json({ success: false, message: "Please log in as admin." });
  }

  jwt.verify(parts[1], process.env.JWT_SECRET, (error, decoded) => {
    if (error) {
      return res.status(401).json({ success: false, message: "Invalid or expired token." });
    }
    if (decoded.role !== "admin") {
      return res.status(403).json({ success: false, message: "Admin access required." });
    }
    req.user = decoded;
    next();
  });
}

module.exports = { protect };
