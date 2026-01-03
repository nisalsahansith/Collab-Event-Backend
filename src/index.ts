import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import http from "http";
import { Server } from "socket.io";
import streamifier from "streamifier";
import Message from "./models/message.model";

import authRouter from "./routes/auth";
import postRouter from "./routes/post";
import messageRoutes from "./routes/message";
import userRoutes from "./routes/user";
import commentRoutes from "./routes/comment";
import reportRoutes from "./routes/report.routes";
// import createMessageRoutes from "./routes/message.js"; // Duplicated import removed
import cloudinary from "./config/cloudinary";
import { upload } from "./middleware/upload";
import adminRoutes from "./routes/admin.routes";

dotenv.config();

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI as string;

const app = express();
const server = http.createServer(app);

const allowedOrigins = [
  "http://localhost:5173",
  "https://collab-event.vercel.app"
];

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST"]
  },
});

app.use(express.json());

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.options("*", cors());

// Test route
app.get("/", (req, res) => {
  res.send("Backend running...");
});

app.use(express.json({ limit: "10mb" })); 
app.set("io", io);

// API Routes
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/post", postRouter);
app.use("/api/v1/messages", messageRoutes); 
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/comments", commentRoutes);
app.use("/api/v1/reports", reportRoutes);
app.use("/api/v1/admin", adminRoutes);

// Socket.IO for real-time chat
io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  // Join user room
  socket.on("joinRoom", (userId: string) => {
    socket.join(userId);
    console.log(`User joined room: ${userId}`);
  });

  // Send text or image message
  socket.on("sendMessage", async (data) => {
    try {
      let imageUrl: string | null = null;

      // Handle Base64 file upload
      if (data.fileBase64) {
        const base64Data = data.fileBase64.split(";base64,").pop();
        const buffer = Buffer.from(base64Data!, "base64");

        imageUrl = await new Promise<string | null>((resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            { folder: "chat_images" },
            (err, result) =>
              err ? reject(err) : resolve(result?.secure_url || null)
          );
          streamifier.createReadStream(buffer).pipe(uploadStream);
        });
      }

      // Save Message
      const messageData: any = {
        sender: data.senderId,
        receiver: data.receiverId,
        text: data.text || "",
      };
      
      if (imageUrl) {
        messageData.image = imageUrl;
      }
      
      const newMessage = await Message.create(messageData);

      // Emit to sender & receiver
      // io.to(data.senderId).emit("receiveMessage", newMessage);
      io.to(data.receiverId).emit("receiveMessage", newMessage);

    } catch (e) {
      console.error("Chat Error:", e);
    }
  });

  socket.on("disconnect", () => console.log("User disconnected:", socket.id));
});
  
// Connect to MongoDB
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    // Start server after DB connection
    // Note: On Vercel, this server.listen is often skipped or handled by the platform
    // but kept here for local dev compatibility.
    if (process.env.NODE_ENV !== 'production') {
        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    }
  })
  .catch((err) => {
    console.error("DB connection error:", err);
    process.exit(1);
  });

export default app;