import User from "../models/User.js";
import Course from "../models/Course.js";
import { httpError } from "../middleware/errorHandler.js";
import { buildRecommendations } from "../services/recommendationService.js";

/** GET /api/recommendations/:userId */
export async function getRecommendations(req, res, next) {
  try {
    const { userId } = req.params;
    if (req.user.id !== userId) {
      throw httpError(403, "You can only view your own recommendations");
    }
    const limit = Math.min(parseInt(req.query.limit, 10) || 12, 100);

    const [user, allCourses] = await Promise.all([
      User.findById(userId).select("interests").lean(),
      Course.find({})
        .select("title description tags averageRating reviewCount")
        .lean(),
    ]);

    if (!user) {
      throw httpError(404, "User not found");
    }
    const interests = user.interests || [];
    const top = buildRecommendations(interests, allCourses, limit);

    res.json({
      interests,
      recommendations: top,
    });
  } catch (err) {
    next(err);
  }
}
