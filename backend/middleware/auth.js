import jwt from "jsonwebtoken";
import User from "../models/User.js";

/**
 * Verifies JWT from Authorization: Bearer <token> and attaches req.user.
 */
export function authenticate(req, res, next) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.userId, role: decoded.role };
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

/** Loads full user document when needed (e.g. recommendations). */
export async function attachUserDoc(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    req.userDoc = user;
    next();
  } catch (err) {
    next(err);
  }
}

/** Restricts route to admin users only. */
export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}
