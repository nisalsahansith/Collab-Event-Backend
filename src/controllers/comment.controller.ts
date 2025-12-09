// comment.controller.ts
import { Request, Response } from "express";
import { Comment } from "../models/comment.model";
import { AUthRequest } from "../middleware/auth";

export const addComment = async (req: AUthRequest, res: Response) => {
  try {
    const { text } = req.body;
    const postId = req.params.postId;
    const userId = req.user!.sub;

    if (!text?.trim()) {
      return res.status(400).json({ message: "Comment is required" });
    }

    const comment = await Comment.create({
      post: postId,
      user: userId,
      text,
    });

    const populated = await comment.populate("user", "name imageURL");

    res.status(201).json(populated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to add comment" });
  }
};

export const getPostComments = async (req: Request, res: Response) => {
  try {
    const postId = req.params.postId;

    const comments = await Comment.find({ post: postId })
      .populate("user", "name imageURL")
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load comments" });
  }
};

export const deleteComment = async (req: AUthRequest, res: Response) => {
  const comment = await Comment.findById(req.params.id);

  if (!comment) {
    return res.status(404).json({ message: "Comment not found" });
  }

  if (comment.user.toString() !== req.user!.sub) {
    return res.status(403).json({ message: "Not authorized" });
  }

  await comment.deleteOne();

  res.json({ message: "Comment deleted" });
};
