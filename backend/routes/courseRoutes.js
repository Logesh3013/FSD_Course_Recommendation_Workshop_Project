import { Router } from "express";
import {
  getCourses,
  createCourse,
  getTopRated,
  getTrending,
} from "../controllers/courseController.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.get("/", getCourses);
router.get("/top-rated", getTopRated);
router.get("/trending", getTrending);
router.post("/", authenticate, requireAdmin, createCourse);

export default router;
