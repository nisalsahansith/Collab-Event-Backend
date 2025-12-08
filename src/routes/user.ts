
// Get all users except admins & current user
// router.get("/chat-list", authenticate, async (req, res) => {
//   try {
//     const myId = (req as any).user.sub;

import { getMyProfile } from "../controllers/auth.controller";
import router from "./auth";
import { authenticate } from "../middleware/auth";

//     const users = await User.find({
//       _id: { $ne: myId },
//       role: { $ne: Role.ADMIN },
//     }).select("_id name image");

//     res.json(users);
//   } catch {
//     res.status(500).json({ message: "Failed to load users" });
//   }
// });

router.get("/me", authenticate, getMyProfile);


export default router;
