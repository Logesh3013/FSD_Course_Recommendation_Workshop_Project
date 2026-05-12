import mongoose from "mongoose";
import Review from "../models/Review.js";
import Course from "../models/Course.js";
import { httpError } from "../middleware/errorHandler.js";

/** Recompute averageRating and reviewCount for a course from all reviews */
async function refreshCourseStats(courseId) {
  const agg = await Review.aggregate([
    { $match: { courseId: new mongoose.Types.ObjectId(courseId) } },
    {
      $group: {
        _id: null,
        avg: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);
  const avg = agg[0]?.avg ?? 0;
  const count = agg[0]?.count ?? 0;
  await Course.findByIdAndUpdate(courseId, {
    averageRating: Math.round(avg * 100) / 100,
    reviewCount: count,
  });
}

/** POST /api/reviews */
export async function addReview(req, res, next) {
  try {
    const { courseId, rating, comment = "" } = req.body;
    if (!courseId || rating == null) {
      throw httpError(400, "courseId and rating are required");
    }
    const r = Number(rating);
    if (r < 1 || r > 5 || !Number.isInteger(r)) {
      throw httpError(400, "rating must be an integer between 1 and 5");
    }
    const course = await Course.findById(courseId);
    if (!course) {
      throw httpError(404, "Course not found");
    }
    let review;
    try {
      review = await Review.create({
        userId: req.user.id,
        courseId,
        rating: r,
        comment: String(comment).trim(),
      });
    } catch (e) {
      if (e.code === 11000) {
        throw httpError(
          409,
          "You have already reviewed this course. Delete the old review first or update via a future endpoint."
        );
      }
      throw e;
    }
    await refreshCourseStats(courseId);
    const populated = await Review.findById(review._id)
      .populate("userId", "name email")
      .populate("courseId", "title")
      .lean();
    res.status(201).json({ review: populated });
  } catch (err) {
    next(err);
  }
}

/** GET /api/reviews/mine — course IDs the current user has reviewed */
export async function listMyReviews(req, res, next) {
  try {
    const rows = await Review.find({ userId: req.user.id })
      .select("courseId")
      .lean();
    const courseIds = rows.map((r) => String(r.courseId));
    res.json({ courseIds });
  } catch (err) {
    next(err);
  }
}
