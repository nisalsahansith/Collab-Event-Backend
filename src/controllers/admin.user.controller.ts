// controllers/admin.users.controller.ts
import { Request, Response } from "express";
import {User} from "../models/user.model";

export const getAllUsers = async (req: Request, res: Response) => {
  try {
      const users = await User.find().select("-password");
      res.json(users);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
};

export const banUser = async (req: Request, res: Response) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { banned: true });
    res.json({ msg: "User banned successfully" });
  } catch {
    res.status(400).json({ msg: "Error banning user" });
  }
};
