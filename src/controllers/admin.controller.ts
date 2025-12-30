// controllers/admin.controller.ts
import { Request, Response } from "express";
import {User} from "../models/user.model";
import { Post } from "../models/post.model";
import { AUthRequest } from "../middleware/auth";

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const users = await User.countDocuments();
    const posts = await Post.countDocuments();
    const reports = await Post.aggregate([
      { $unwind: "$reports" },
      { $count: "totalReports" }
    ]);

    res.json({
      users,
      posts,
      reports: reports[0]?.totalReports || 0,
      activeToday: Math.floor(Math.random() * users) // demo logic - change later
    });

  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const getLatestReports = async (req: AUthRequest, res: Response) => {
  try {
    // Fetch latest posts with reports, sorted by report date descending
    const posts = await Post.find({ "reports.0": { $exists: true } })
      .sort({ "reports.date": -1 })
      .limit(10) // latest 10 reports
      .populate("reports.userId", "name email") // include reporter info
      .populate("owner", "name"); // post owner

    res.json(posts);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ msg: "Server error", error: error.message });
  }
};