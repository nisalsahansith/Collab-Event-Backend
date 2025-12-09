import { Router } from "express";
import { addComment, deleteComment, getPostComments } from "../controllers/comment.controller";
import { authenticate } from "../middleware/auth";

const router = Router()

router.post("/:postId", authenticate, addComment);
router.get("/:postId", getPostComments);
router.delete("/:id", authenticate, deleteComment);

export default router;
