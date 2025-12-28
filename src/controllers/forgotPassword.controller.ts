import {User} from "../models/user.model";
import bcrypt from "bcrypt";
import { sendEmail } from "../utils/sendEmails";
import { Request, Response } from "express";

/* ============================
   1. SEND OTP
============================ */
export const sendOtp = async (req:Request, res:Response) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ msg: "User not found" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    user.resetOtp = otp;
    user.resetOtpExpire = new Date(Date.now() + 10 * 60 * 1000);  // 10 minutes
    await user.save();

    await sendEmail(email, "Password Reset OTP", `Your OTP is ${otp}`);

    res.json({ msg: "OTP sent to email" });

  } catch (error) {
    res.status(500).json({ msg: "Server Error", error });
  }
};


/* ============================
   2. VERIFY OTP
============================ */
export const verifyOtp = async (req:Request, res:Response) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({
      email,
      resetOtp: otp,
      resetOtpExpire: { $gt: Date.now() }
    });

    if (!user) return res.status(400).json({ msg: "Invalid or expired OTP" });

    res.json({ msg: "OTP Verified" });

  } catch (error) {
    res.status(500).json({ msg: "Server Error", error });
  }
};


/* ============================
   3. RESET PASSWORD
============================ */
export const resetPassword = async (req:Request, res:Response) => {
  try {
    const { email, newPassword } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ msg: "User not found" });

    const hashed = await bcrypt.hash(newPassword, 10);

    user.password = hashed;
    user.resetOtp = null;
    user.resetOtpExpire = null;

    await user.save();

    res.json({ msg: "Password reset successful" });

  } catch (error) {
    res.status(500).json({ msg: "Server Error", error });
  }
};
