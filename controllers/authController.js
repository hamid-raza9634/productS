const jwt = require("jsonwebtoken");
const User = require("../models/User");

function login(req, res, next) {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email and password are required." });
  }

  User.findOne({ email }).select("+password")
    .then((user) => {
      if (!user) {
        return res.status(401).json({ success: false, message: "Invalid email or password." });
      }
      return user.comparePassword(password).then((matched) => {
        if (!matched) {
          return res.status(401).json({ success: false, message: "Invalid email or password." });
        }

        const token = jwt.sign(
          { id: user._id.toString(), email: user.email, role: user.role },
          process.env.JWT_SECRET,
          { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
        );

        res.json({
          success: true,
          message: "Admin login successful.",
          token,
          admin: { id: user._id, name: user.name, email: user.email, role: user.role }
        });
      });
    })
    .catch(next);
}

module.exports = { login };
