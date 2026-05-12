import { Router } from "express";
import { getRecommendations } from "../controllers/recommendationController.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.get("/:userId", authenticate, getRecommendations);

export default router;
