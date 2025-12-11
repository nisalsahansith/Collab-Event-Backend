
// Get all users except admins & current user
// router.get("/chat-list", authenticate, async (req, res) => {
//   try {
//     const myId = (req as any).user.sub;

import { changePassword, getMyProfile } from "../controllers/auth.controller";
import router from "./auth";
import { authenticate } from "../middleware/auth";
import { upload } from "../middleware/upload";
import { getUserById, updateProfile } from "../controllers/user.controller";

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
router.put(
  "/update-profile",
  authenticate,
  upload.single("image"),
  updateProfile
);

router.put(
  "/change-password",
  authenticate,
  changePassword
);

router.get("/:id", getUserById);
export default router;
