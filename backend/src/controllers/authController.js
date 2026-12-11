const crypto = require("crypto");
const asyncHandler = require("../utils/asyncHandler");
const { success, failure } = require("../utils/apiResponse");
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require("../utils/jwt");
const { sequelize, User, RefreshToken, VetProfile } = require("../models");

function findUserByEmail(email) {
  const normalized = email.trim().toLowerCase();
  return User.findOne({
    where: sequelize.where(sequelize.fn("LOWER", sequelize.col("email")), normalized),
  });
}

function msFromExpiry(expiry) {
  // supports formats like "7d", "15m"
  const match = /^(\d+)([smhd])$/.exec(expiry);
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  const value = parseInt(match[1], 10);
  const unit = match[2];
  const multipliers = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return value * multipliers[unit];
}

async function issueTokens(user) {
  const payload = { sub: user.id, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  const expiresAt = new Date(
    Date.now() + msFromExpiry(process.env.JWT_REFRESH_EXPIRES_IN || "7d")
  );

  await RefreshToken.create({
    token: refreshToken,
    userId: user.id,
    expiresAt,
  });

  return { accessToken, refreshToken };
}

function sanitizeUser(user) {
  const { id, name, email, role, phone, avatarUrl, isActive, createdAt } = user;
  return { id, name, email, role, phone, avatarUrl, isActive, createdAt };
}

const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await findUserByEmail(normalizedEmail);
  if (existing) return failure(res, 409, "An account with this email already exists.");

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    phone,
    role: role || "owner",
  });

  if (user.role === "vet") {
    await VetProfile.create({ userId: user.id });
  }

  const tokens = await issueTokens(user);

  return success(res, 201, "Registration successful.", {
    user: sanitizeUser(user),
    ...tokens,
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await findUserByEmail(email);
  if (!user) {
    console.warn(`[login] No user found for email: "${email}"`);
    return failure(res, 401, "Invalid email or password.");
  }

  const valid = await user.comparePassword(password);
  if (!valid) {
    console.warn(`[login] Password mismatch for email: "${email}" (user id: ${user.id})`);
    return failure(res, 401, "Invalid email or password.");
  }

  if (!user.isActive) return failure(res, 403, "This account has been deactivated.");

  const tokens = await issueTokens(user);

  return success(res, 200, "Login successful.", {
    user: sanitizeUser(user),
    ...tokens,
  });
});

const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return failure(res, 400, "refreshToken is required.");

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (err) {
    return failure(res, 401, "Invalid or expired refresh token.");
  }

  const stored = await RefreshToken.findOne({ where: { token: refreshToken } });
  if (!stored || stored.revoked) {
    return failure(res, 401, "Refresh token has been revoked.");
  }
  if (new Date(stored.expiresAt) < new Date()) {
    return failure(res, 401, "Refresh token has expired.");
  }

  const user = await User.findByPk(decoded.sub);
  if (!user || !user.isActive) return failure(res, 401, "User no longer exists.");

  // rotate refresh token
  stored.revoked = true;
  await stored.save();

  const tokens = await issueTokens(user);

  return success(res, 200, "Token refreshed.", tokens);
});

const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (refreshToken) {
    await RefreshToken.update({ revoked: true }, { where: { token: refreshToken } });
  }
  return success(res, 200, "Logged out successfully.");
});

const me = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.user.id, {
    include: [{ model: VetProfile, as: "VetProfile" }],
  });
  if (!user) return failure(res, 404, "User not found.");
  return success(res, 200, "Current user fetched.", { user: sanitizeUser(user), vetProfile: user.VetProfile || null });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await findUserByEmail(email);

  // Always respond the same way to avoid leaking which emails are registered
  if (!user) {
    return success(res, 200, "If that email exists, a reset link has been generated.");
  }

  const token = crypto.randomBytes(32).toString("hex");
  user.passwordResetToken = crypto.createHash("sha256").update(token).digest("hex");
  user.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 mins
  await user.save();

  // In production this would be emailed. Returned here for demo/testing purposes.
  return success(res, 200, "If that email exists, a reset link has been generated.", {
    demoResetToken: token,
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const hashed = crypto.createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    where: { passwordResetToken: hashed },
  });

  if (!user || !user.passwordResetExpires || new Date(user.passwordResetExpires) < new Date()) {
    return failure(res, 400, "Password reset token is invalid or has expired.");
  }

  user.password = password;
  user.passwordResetToken = null;
  user.passwordResetExpires = null;
  await user.save();

  return success(res, 200, "Password has been reset successfully.");
});

module.exports = {
  register,
  login,
  refresh,
  logout,
  me,
  forgotPassword,
  resetPassword,
};