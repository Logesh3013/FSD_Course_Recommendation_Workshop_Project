import Course from "../models/Course.js";
import { httpError } from "../middleware/errorHandler.js";

/** GET /api/courses — list with optional tag filter and sort */
export async function getCourses(req, res, next) {
  try {
    const { tag, search, sort } = req.query;
    let query = {};

    if (tag) {
      const t = String(tag).trim().toLowerCase();
      query.tags = t;
    }
    if (search) {
      const s = String(search).trim();
      query.$or = [
        { title: new RegExp(s, "i") },
        { description: new RegExp(s, "i") },
      ];
    }

    let sortSpec = { createdAt: -1 };
    if (sort === "top-rated") {
      sortSpec = { averageRating: -1, reviewCount: -1 };
    } else if (sort === "trending") {
      sortSpec = { reviewCount: -1, averageRating: -1 };
    }

    const courses = await Course.find(query).sort(sortSpec).lean();
    res.json({ courses });
  } catch (err) {
    next(err);
  }
}

/** GET /api/courses/top — top-rated courses */
export async function getTopRated(req, res, next) {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 6, 50);
    const courses = await Course.find({})
      .sort({ averageRating: -1, reviewCount: -1 })
      .limit(limit)
      .lean();
    res.json({ courses });
  } catch (err) {
    next(err);
  }
}

/** GET /api/courses/trending — most reviewed courses */
export async function getTrending(req, res, next) {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 6, 50);
    const courses = await Course.find({})
      .sort({ reviewCount: -1, averageRating: -1 })
      .limit(limit)
      .lean();
    res.json({ courses });
  } catch (err) {
    next(err);
  }
}

/** POST /api/courses — admin only */
export async function createCourse(req, res, next) {
  try {
    const { title, description = "", tags = [] } = req.body;
    if (!title) {
      throw httpError(400, "title is required");
    }
    const normalizedTags = Array.isArray(tags)
      ? tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean)
      : [];
    const course = await Course.create({
      title: title.trim(),
      description: String(description).trim(),
      tags: [...new Set(normalizedTags)],
      averageRating: 0,
      reviewCount: 0,
    });
    res.status(201).json({ course });
  } catch (err) {
    next(err);
  }
}
