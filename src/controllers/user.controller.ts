import express from "express";
import  { User, Role } from "../models/user.model";
import { AUthRequest } from "../middleware/auth";

const router = express.Router();

export const getMyProfile = async (req: AUthRequest, res: Response) => {
  const user = await User.findById(req.user!.id).select("-password");
  res.json(user);
};

export default User;