// controllers/admin.posts.controller.ts
import { Request, Response } from "express";
import { Post } from "../models/post.model";

export const getAllPosts = async (req: Request, res: Response) => {
  try {
    const posts = await Post.find().populate("owner", "name email");
    res.json(posts);
  } catch {
    res.status(500).json({ msg: "Server error" });
  }
};

export const deletePostByAdmin = async (req: Request, res: Response) => {
  try {
    await Post.findByIdAndDelete(req.params.id);
    res.json({ message: "Post deleted successfully" });
  } catch {
    res.status(500).json({ message: "Failed to delete" });
  }
};
