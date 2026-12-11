const { failure } = require("../utils/apiResponse");

function notFound(req, res) {
  return failure(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.name === "SequelizeValidationError" || err.name === "SequelizeUniqueConstraintError") {
    const errors = err.errors ? err.errors.map((e) => e.message) : [err.message];
    return failure(res, 400, "Validation error.", errors);
  }

  if (err.name === "ZodError") {
    const errors = err.errors.map((e) => `${e.path.join(".")}: ${e.message}`);
    return failure(res, 400, "Validation error.", errors);
  }

  const status = err.statusCode || 500;
  const message = err.message || "Internal server error.";
  return failure(res, status, message);
}

module.exports = { notFound, errorHandler };
