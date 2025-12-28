import { Router } from "express"
import {
  getMyProfile,
  login,
  refreshToken,
  registerAdmin,
  registerUser
} from "../controllers/auth.controller"
import { authenticate } from "../middleware/auth"
import { requireRole } from "../middleware/role"
import { Role } from "../models/user.model"
import { sendOtp, verifyOtp, resetPassword } from "../controllers/forgotPassword.controller"

const router = Router()

router.post("/register", registerUser)

router.post("/login", login)

router.post("/refresh", refreshToken)

router.post(
  "/admin/register",
  authenticate,
  requireRole([Role.ADMIN]),
  registerAdmin
)

router.get("/me", authenticate, getMyProfile)


router.post("/forgot-password", sendOtp);     // Step 1: Send OTP
router.post("/verify-otp", verifyOtp);        // Step 2: Verify OTP
router.post("/reset-password", resetPassword); // Step 3: Change Password


export default router
