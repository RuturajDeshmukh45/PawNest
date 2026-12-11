// Creates (or resets the password of) a single admin account without
// touching any other data. Safe to run at any time - unlike seed.js, this
// never drops or recreates tables.
//
// Usage:
//   npm run create-admin
//   npm run create-admin -- admin@yourclinic.com YourPassword123
require("dotenv").config();
const { sequelize, User } = require("./models");

async function createAdmin() {
  const email = process.argv[2] || "admin@pawnest.com";
  const password = process.argv[3] || "Admin@123";
  const name = process.argv[4] || "Admin User";

  await sequelize.authenticate();
  await sequelize.sync(); // creates tables only if they don't already exist

  let admin = await User.findOne({ where: { email } });

  if (admin) {
    admin.password = password; // triggers the beforeSave hash hook
    admin.role = "admin";
    admin.isActive = true;
    await admin.save();
    console.log(`Existing user updated to admin: ${email}`);
  } else {
    admin = await User.create({ name, email, password, role: "admin" });
    console.log(`Admin account created: ${email}`);
  }

  console.log(`You can now log in with:\n  Email: ${email}\n  Password: ${password}`);
  process.exit(0);
}

createAdmin().catch((err) => {
  console.error("Failed to create admin:", err);
  process.exit(1);
});
