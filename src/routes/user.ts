import express from "express";
import User, { Role } from "../models/user.model";
import { authenticate } from "../middleware/auth";

const router = express.Router();

// Get all users except admins & current user
router.get("/chat-list", authenticate, async (req, res) => {
  try {
    const myId = (req as any).user.sub;

    const users = await User.find({
      _id: { $ne: myId },
      role: { $ne: Role.ADMIN },
    }).select("_id name image");

    res.json(users);
  } catch {
    res.status(500).json({ message: "Failed to load users" });
  }
});

export default router;
