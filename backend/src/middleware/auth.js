const { verifyAccessToken } = require("../utils/jwt");
const { failure } = require("../utils/apiResponse");
const { User } = require("../models");

async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      return failure(res, 401, "Authentication required. No token provided.");
    }
    const token = header.split(" ")[1];
    const decoded = verifyAccessToken(token);

    const user = await User.findByPk(decoded.sub);
    if (!user || !user.isActive) {
      return failure(res, 401, "User no longer exists or is inactive.");
    }

    req.user = { id: user.id, role: user.role, email: user.email, name: user.name };
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return failure(res, 401, "Access token expired.");
    }
    return failure(res, 401, "Invalid access token.");
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) return failure(res, 401, "Authentication required.");
    if (!roles.includes(req.user.role)) {
      return failure(res, 403, "You do not have permission to perform this action.");
    }
    next();
  };
}

module.exports = { authenticate, authorize };
