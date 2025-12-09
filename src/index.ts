import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import http from "http";
import { Server } from "socket.io";
import Message from "./models/message.model";

import authRouter from "./routes/auth";
import postRouter from "./routes/post";
import messageRoutes from "./routes/message";
import userRoutes from "./routes/user";
import commentRoutes from "./routes/comment";

dotenv.config();

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI as string;

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

// Middleware
app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Test route
app.get("/", (req, res) => {
  res.send("Backend running...");
});

// API Routes
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/post", postRouter);
app.use("/api/v1/messages", messageRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/comments", commentRoutes);


// Socket.IO for real-time chat
io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  socket.on("joinRoom", (userId) => {
    socket.join(userId);
    console.log(`User joined room: ${userId}`);
  });

  socket.on("sendMessage", async (data) => {
    try {
      // Validate IDs first
      console.log(data.senderId,data.receiverId)
      if (!mongoose.Types.ObjectId.isValid(data.senderId) || !mongoose.Types.ObjectId.isValid(data.receiverId)) {
        console.error("Invalid sender or receiver ID");
        return;
      }

      const newMessage = new Message({
        sender: new mongoose.Types.ObjectId(data.senderId),
        receiver: new mongoose.Types.ObjectId(data.receiverId),
        text: data.text,
      });

      await newMessage.save();

      // Emit to both sender and receiver rooms
      io.to(data.receiverId).emit("receiveMessage", newMessage);
      // io.to(data.senderId).emit("receiveMessage", newMessage);

      console.log("Message saved and emitted:", newMessage);
    } catch (err) {
      console.error("Failed to save message:", err);
    }
  })
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// Connect to MongoDB
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    // Start server after DB connection
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("DB connection error:", err);
    process.exit(1);
  });
