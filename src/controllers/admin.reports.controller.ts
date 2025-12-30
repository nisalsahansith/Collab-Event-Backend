// controllers/admin.reports.controller.ts
import { Request, Response } from "express";
import { Post } from "../models/post.model";

export const getReportedPosts = async (req: Request, res: Response) => {
  try {
    const posts = await Post.find({ "reports.0": { $exists: true } })
      .populate("reports.userId", "name")
      .sort({ createdAt: -1 });

      res.json(posts);
      console.log(posts)
  } catch {
    res.status(500).json({ msg: "Error fetching reports" });
  }
};

export const dismissReports = async (req: Request, res: Response) => {
  try {
    await Post.findByIdAndUpdate(req.params.id, { $set: { reports: [] }});
    res.json({ msg: "Reports dismissed successfully" });
  } catch {
    res.status(400).json({ msg: "Failed to dismiss reports" });
  }
};
