import { Router } from "express";
import Message from "../models/message.model";
import { authenticate } from "../middleware/auth";
import { getChatUsers, getMessages, sendMessage } from "../controllers/message.controller";

const router = Router();

router.get("/chats", authenticate, getChatUsers);
router.get("/:userId/:otherId", getMessages);
router.post("/", sendMessage);


export default router;
