import mongoose from "mongoose";

/**
 * Course model — catalog entries with tags and aggregated rating stats.
 */
const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    tags: [{ type: String, trim: true, lowercase: true }],
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    /** Used for "trending" — number of reviews submitted */
    reviewCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Course", courseSchema);
