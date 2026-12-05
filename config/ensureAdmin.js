const User = require("../models/User");

function ensureAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.warn("ADMIN_EMAIL/ADMIN_PASSWORD not set; no initial admin was created.");
    return Promise.resolve();
  }
  if (password.length < 12) {
    return Promise.reject(new Error("ADMIN_PASSWORD must be at least 12 characters."));
  }

  return User.findOne({ email: email.toLowerCase() })
    .then((existing) => {
      if (existing) {
        console.log(`Admin account already exists: ${email.toLowerCase()}`);
        return;
      }
      return User.create({
        name: "Store Admin",
        email: email.toLowerCase(),
        password,
        role: "admin"
      }).then(() => console.log(`Initial admin created: ${email.toLowerCase()}`));
    });
}

module.exports = ensureAdmin;
