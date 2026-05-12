import { Router } from "express";
import { addReview, listMyReviews } from "../controllers/reviewController.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.get("/mine", authenticate, listMyReviews);
router.post("/", authenticate, addReview);

export default router;
