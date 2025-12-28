import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { reportPost } from "../controllers/report.controller";

const router = Router();

// POST /post/report/:postId
router.post("/post/:postId", authenticate, reportPost);

export default router;
