import mongoose from "mongoose";

/**
 * Review model — one rating/comment per user per course (enforced in controller).
 */
const reviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

reviewSchema.index({ userId: 1, courseId: 1 }, { unique: true });

export default mongoose.model("Review", reviewSchema);
