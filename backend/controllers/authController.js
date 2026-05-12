import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Course from "../models/Course.js";
import { httpError } from "../middleware/errorHandler.js";
import {
  buildRecommendations,
  topRatedSlice,
  trendingSlice,
} from "../services/recommendationService.js";

/** At least 8 chars, letter, number, special character */
function validatePasswordStrength(password) {
  if (typeof password !== "string" || password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (!/[a-zA-Z]/.test(password)) {
    return "Password must include at least one letter";
  }
  if (!/\d/.test(password)) {
    return "Password must include at least one number";
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return "Password must include at least one special character";
  }
  return null;
}

function signToken(user) {
  return jwt.sign(
    { userId: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

/** POST /api/auth/register */
export async function register(req, res, next) {
  try {
    const { name, email, password, interests = [] } = req.body;
    if (!name || !email || !password) {
      throw httpError(400, "Name, email, and password are required");
    }
    const pwdErr = validatePasswordStrength(password);
    if (pwdErr) {
      throw httpError(400, pwdErr);
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      throw httpError(409, "Email already registered");
    }
    const hashed = await bcrypt.hash(password, 10);
    const normalizedInterests = Array.isArray(interests)
      ? interests.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
      : [];
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashed,
      interests: normalizedInterests,
    });
    const token = signToken(user);
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        interests: user.interests,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
}

/** POST /api/auth/login */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      throw httpError(400, "Email and password are required");
    }
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw httpError(401, "Invalid email or password");
    }
    const token = signToken(user);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        interests: user.interests,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/auth/interests — update interests.
 * Query includeDashboard=1 returns recommendations + top + trending in one response
 * (single course query on the server) so the client can show the dashboard immediately.
 */
export async function updateInterests(req, res, next) {
  try {
    const { interests } = req.body;
    if (!Array.isArray(interests)) {
      throw httpError(400, "interests must be an array of tag strings");
    }
    const normalized = interests
      .map((t) => String(t).trim().toLowerCase())
      .filter(Boolean);
    const uniqueInterests = [...new Set(normalized)];

    const includeDashboard =
      req.query.includeDashboard === "1" || req.query.includeDashboard === "true";

    const [userDoc, allCourses] = await Promise.all([
      User.findByIdAndUpdate(
        req.user.id,
        { interests: uniqueInterests },
        { new: true }
      ).select("-password"),
      includeDashboard
        ? Course.find({})
            .select("title description tags averageRating reviewCount")
            .lean()
        : Promise.resolve(null),
    ]);

    if (!userDoc) {
      throw httpError(404, "User not found");
    }

    const user = {
      id: userDoc._id,
      name: userDoc.name,
      email: userDoc.email,
      interests: userDoc.interests || [],
      role: userDoc.role,
    };

    const out = { user };

    if (includeDashboard && allCourses) {
      const recLimit = Math.min(
        parseInt(req.query.recLimit, 10) || 24,
        100
      );
      const sectionLimit = Math.min(parseInt(req.query.sectionLimit, 10) || 4, 20);
      const interestList = user.interests;

      out.interests = interestList;
      out.recommendations = buildRecommendations(interestList, allCourses, recLimit);
      out.topRated = topRatedSlice(allCourses, sectionLimit);
      out.trending = trendingSlice(allCourses, sectionLimit);
    }

    res.json(out);
  } catch (err) {
    next(err);
  }
}
