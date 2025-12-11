// controllers/user.controller.ts
import { Response } from "express";
import { User } from "../models/user.model";
import { AUthRequest } from "../middleware/auth";
import cloudinary from "../config/cloudinary";

export const updateProfile = async (req: AUthRequest, res: Response) => {
  try {
      if (!req.user?.sub) {
        console.log(req.user.sub)
      return res.status(401).json({ message: "Unauthorized" });
    }

    const { name } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ message: "Name is required" });
    }

    const updateData: any = { name };

      if (req.file) {
        const result: any = await new Promise((resole, reject) => {
                const upload_stream = cloudinary.uploader.upload_stream(
                  { folder: "posts" },
                  (error, result) => {
                    if (error) {
                      return reject(error)
                    }
                    resole(result)
                  }
                )
                upload_stream.end(req.file?.buffer)
              })
              updateData.imageURL = result.secure_url
    }

    const user = await User.findByIdAndUpdate(
      req.user.sub,
      updateData,
      { new: true, select: "-password" }
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "Profile updated",
      data: user,
    });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
};


// GET user by ID
export const getUserById = async (req:AUthRequest, res:Response) => {
  try {
    const userId = req.params.id;
    const user = await User.findById(userId).select("name imageURL");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


// import express from "express";
// import  { User, Role } from "../models/user.model";
// import { AUthRequest } from "../middleware/auth";

// const router = express.Router();

// export const getMyProfile = async (req: AUthRequest, res: Response) => {
//   const user = await User.findById(req.user!.id).select("-password");
//   res.json(user);
// };

// export default User;