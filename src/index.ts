import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import mongoose from "mongoose"
import authRouter from "./routes/auth"
import { authenticate } from "./middleware/auth"
import { requireRole } from "./middleware/role"
import { Role } from "./models/user.model"
import router from "./routes/post"
dotenv.config()

const PORT = process.env.PORT
const MONGO_URI = process.env.MONGO_URI as string

const app = express()

app.use(express.json())
app.use(
  cors({
    origin: "http://localhost:5173",  // MUST be string
    credentials: true,                // REQUIRED for cookies + tokens
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.get("/", (req, res) => {
  res.send("BE running...")
})

app.use("/api/v1/auth", authRouter)
app.use("/api/v1/post" , router)

// sample route with auth

// public
app.get("/test-1", (req, res) => {})

// protected
app.get("/test-2", authenticate, (req, res) => {})

// admin only
app.get("/test-3", authenticate, requireRole([Role.ADMIN]), (req, res) => {})

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("DB connected")
  })
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })

app.listen(PORT, () => {
  console.log("Server is running")
})