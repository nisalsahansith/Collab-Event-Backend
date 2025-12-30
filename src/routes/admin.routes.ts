// routes/admin.routes.ts
import express from "express";
import { authenticate } from "../middleware/auth";
import { adminOnly } from "../middleware/auth";

import { getDashboardStats, getLatestReports } from "../controllers/admin.controller";
import { getAllUsers, banUser } from "../controllers/admin.user.controller";
import { getAllPosts, deletePostByAdmin } from "../controllers/admin.posts.controller";
import { getReportedPosts, dismissReports } from "../controllers/admin.reports.controller";
import { requireRole } from "../middleware/role";
import { Role } from "../models/user.model";

const router = express.Router();

// Dashboard stats
router.get("/stats", authenticate, adminOnly, getDashboardStats);

// Users
router.get("/users", authenticate, requireRole([Role.ADMIN]), getAllUsers);
router.patch("/users/ban/:id", authenticate, adminOnly, banUser);

// Posts
router.get("/posts", authenticate, adminOnly, getAllPosts);
router.delete("/posts/:id", authenticate, adminOnly, deletePostByAdmin);

// Reports
router.get("/reports", authenticate, requireRole([Role.ADMIN]), getReportedPosts);
router.patch("/reports/dismiss/:id", authenticate, adminOnly, dismissReports);
router.get("/reports/latest", authenticate, requireRole([Role.ADMIN]), getLatestReports);

export default router;
