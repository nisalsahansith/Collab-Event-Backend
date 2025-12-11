import { Router } from "express"
import { authenticate } from "../middleware/auth"
import { requireRole } from "../middleware/role"
import { Role } from "../models/user.model"
import { upload } from "../middleware/upload"
import { createPost, deletePost, getAllPost, getMyPost, getPostsByUser, toggleLikePost, updatePost } from "../controllers/post.controller"
import { generateDescription, generateTags, generateImage } from "../controllers/ai.controller"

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

router.get("/user/:userId", authenticate, getPostsByUser);

router.put("/update/:postId", authenticate, upload.single("image"), updatePost);

router.delete("/delete/:id", authenticate, deletePost);

router.put("/like/:id", authenticate, toggleLikePost);

router.post("/ai/description", generateDescription);
router.post("/ai/tags", generateTags);
router.post("/ai/image", generateImage);


export default router
