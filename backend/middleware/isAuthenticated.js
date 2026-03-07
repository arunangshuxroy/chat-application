import jwt from "jsonwebtoken";
const isAuthenticated = (req, res, next) => {
  try {
    // Try cookie first
    let token = req.cookies?.token;
    // Fallback to Authorization header Bearer token
    if (!token && req.headers?.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }
    if (!token) {
      return res
        .status(401)
        .json({ message: "User not authenticated", success: false });
    }
    const jwtSecret = process.env.JWT_SECRET_KEY;
    if (!jwtSecret) {
      console.error("JWT_SECRET_KEY not configured");
      return res
        .status(500)
        .json({
          message: "Server misconfiguration (missing JWT secret)",
          success: false,
        });
    }
    const decoded = jwt.verify(token, jwtSecret);
    req.id = decoded.userId;
    next();
  } catch (err) {
    console.error("Auth middleware error:", err);
    return res
      .status(401)
      .json({ message: "Invalid or expired token", success: false });
  }
};

export default isAuthenticated;