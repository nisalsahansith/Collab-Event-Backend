import { Request,Response } from "express";
import { AUthRequest } from "../middleware/auth";
import mongoose from "mongoose";
import Message from "../models/message.model";
import cloudinary from "../config/cloudinary";
import { User } from "../models/user.model";

type PopulatedUser = {
  imageURL: any;
  _id: mongoose.Types.ObjectId;
  name: string;
  image?: string;
};


export const getChatUsers = async (req: AUthRequest, res: Response) => {
  try {
      const userIdFromToken =
    req.user?.id || req.user?._id || req.user?.sub;

    if (!userIdFromToken) {
        return res.status(401).json({ message: "Unauthorized" });
    }

    const userId = new mongoose.Types.ObjectId(userIdFromToken);

    const messages = await Message.find({
      $or: [{ sender: userId }, { receiver: userId }],
    })
      .sort({ createdAt: -1 })
      .populate("sender receiver", "name imageURL");

    const usersMap = new Map<string, any>();

    messages.forEach((msg: any) => {
      const sender = msg.sender as PopulatedUser;
      const receiver = msg.receiver as PopulatedUser;

      const otherUser =
        sender._id.toString() === userId.toString()
          ? receiver
          : sender;

      if (!usersMap.has(otherUser._id.toString())) {
        usersMap.set(otherUser._id.toString(), {
          _id: otherUser._id,
          name: otherUser.name,
          image: otherUser.imageURL,
          lastMessage: msg.text,
        });
      }
    });

    res.json(Array.from(usersMap.values()));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load chats" });
  }
};

// Get chat messages between two users
export const getMessages = async (req: Request, res: Response) => {
  try {
    const { userId, otherId } = req.params;

    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: otherId },
        { sender: otherId, receiver: userId },
      ],
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
};

export const sendMessage = async (req:Request, res:Response) => {
  const io = req.app.get("io");
  try {
    const { senderId, receiverId, text } = req.body;
    let imageUrl = "";

    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "chat_images",
      });
      imageUrl = result.secure_url;
    }

    const msg = await Message.create({
      sender: new mongoose.Types.ObjectId(senderId),
      receiver: new mongoose.Types.ObjectId(receiverId),
      text: text || "",     // never null
      image: imageUrl,      // never null
    });

    io.to(receiverId).emit("receiveMessage", msg);
    io.to(senderId).emit("receiveMessage", msg);

    return res.json({ success: true, message: msg });
  } catch (err) {
    if (err instanceof Error) {
      return res.status(500).json({ error: err.message });
    } else {
      return res.status(500).json({ error: "Something went wrong" });
    }
  }
};


// Send a new message
// export const sendMessage = async (req: Request, res: Response) => {
//   try {
//     const { sender, receiver, text } = req.body;

//     const newMessage = new Message({ sender, receiver, text });
//     await newMessage.save();

//     res.json(newMessage);
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Failed to send message" });
//   }
// };
