function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.message === "Origin is not allowed by CORS") {
    return res.status(403).json({ success: false, message: err.message });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: Object.values(err.errors).map((item) => item.message)
    });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid ID or data format." });
  }
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: "That value already exists." });
  }

  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: process.env.NODE_ENV === "production"
      ? "Internal server error"
      : (err.message || "Something went wrong")
  });
}

module.exports = errorHandler;
