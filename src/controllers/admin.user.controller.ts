// controllers/admin.users.controller.ts
import { Request, Response } from "express";
import {Role, User} from "../models/user.model";

export const getAllUsers = async (req: Request, res: Response) => {
  try {
      const users = await User.find().select("-password");
      res.json(users);
      console.log(users)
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

export const toggleUserStatus = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.roles.includes(Role.ADMIN)) return res.status(403).json({ message: "Admins cannot be banned" });

    user.status = user.status === "active" ? "banned" : "active";
    await user.save();

    res.status(200).json({
      message: `User is now ${user.status}`,
      status: user.status
    });

  } catch (err) {
    res.status(500).json({ message: "Failed to update user status" });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    // Check if user exists
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Optional: prevent deleting admins if needed
    if (user.roles.includes(Role.ADMIN)) {
      return res.status(403).json({ message: "Cannot delete an admin user" });
    }

    await user.deleteOne(); // delete user
    res.status(200).json({ message: "User deleted successfully" });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};