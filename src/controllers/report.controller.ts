import { Request, Response } from "express";
import { Post } from "../models/post.model";
import { AUthRequest } from "../middleware/auth";

export const reportPost = async (req: AUthRequest, res: Response) => {
  try {
    const { reason } = req.body;
      const userId = req.user!.sub;

    // Check user and reason
    if (!userId) return res.status(401).json({ msg: "User not authenticated" });
    if (!reason?.trim()) return res.status(400).json({ msg: "Reason is required" });

    // Find the post
      const post = await Post.findById(req.params.postId);
    if (!post) return res.status(404).json({ msg: "Post not found" });

    // Check if user already reported this post
    const alreadyReported = post.reports.some(
      (r) => r.userId.toString() === userId.toString()
    );
    if (alreadyReported) {
      return res.status(400).json({ msg: "You already reported this post" });
    }

    // Add report
    post.reports.push({ userId, reason, date: new Date() });
    await post.save();

    return res.json({ msg: "Post reported successfully" });
  } catch (error: any) {
    console.error(error);
    return res.status(500).json({ msg: "Server error", error: error.message });
  }
};
