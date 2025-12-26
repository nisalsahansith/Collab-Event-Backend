import { Router } from "express";
import Message from "../models/message.model";
import { authenticate } from "../middleware/auth";
import { getChatUsers, getMessages, sendMessage,  } from "../controllers/message.controller";
import { upload } from "../middleware/upload";

const router = Router();

router.get("/chats", authenticate, getChatUsers);
router.get("/:userId/:otherId", getMessages);
router.post("/send", upload.single("image"), sendMessage);
// router.post("/", sendMessage);


export default router;
