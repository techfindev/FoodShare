const jwt = require("jsonwebtoken");

function getJwtSecret() {
  const secret = process.env.JWT_SECRET || process.env.MONGODB_URI;
  if (!secret) {
    throw new Error("Set JWT_SECRET or MONGODB_URI in the backend environment.");
  }
  return secret;
}

function requireAuth(req, res, next) {
  const authorization = req.get("Authorization") || "";
  const [scheme, token] = authorization.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Please sign in to continue" });
  }

  try {
    const payload = jwt.verify(token, getJwtSecret());
    if (!payload.sub || !["user", "donor"].includes(payload.role)) {
      return res.status(401).json({ message: "Your session is invalid. Please sign in again." });
    }
    req.auth = { id: payload.sub, role: payload.role };
    return next();
  } catch {
    return res.status(401).json({ message: "Your session has expired. Please sign in again." });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (req.auth.role !== role) {
      return res.status(403).json({ message: `A ${role} account is required for this action` });
    }
    return next();
  };
}

function createToken(user) {
  return jwt.sign(
    { role: user.role },
    getJwtSecret(),
    { subject: user._id.toString(), expiresIn: "7d" }
  );
}

module.exports = { createToken, requireAuth, requireRole };
