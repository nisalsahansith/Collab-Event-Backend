import { Router } from "express"
import { authenticate } from "../middleware/auth"
import { requireRole } from "../middleware/role"
import { Role } from "../models/user.model"
import { upload } from "../middleware/upload"
import { createPost, getAllPost, getMyPost } from "../controllers/post.controller"

const router = Router()

// only for Authors
router.post(
  "/create",
  authenticate,
  requireRole([Role.ADMIN, Role.USER]),
  upload.single("image"), // form data key name
  createPost
)

router.get("/", getAllPost)

// ADMIN, AUTHOR
router.get(
  "/me",
  authenticate,
  requireRole([Role.ADMIN, Role.USER]),
  getMyPost
)

export default router
