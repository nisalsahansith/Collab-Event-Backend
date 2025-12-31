import mongoose, { Document, Schema } from "mongoose"

export enum Role {
  ADMIN = "ADMIN",
  USER = "USER",
  AUTHOR = "AUTHOR"
}

export interface IUSER extends Document {
  _id: mongoose.Types.ObjectId
  name: string
  email: string
  password: string
  imageURL?: string
  roles: Role[]
  status: string
  
  resetOtp?: string | null
  resetOtpExpire?: Date | null
}

const userSchema = new Schema<IUSER>({
  email: { type: String, unique: true, lowercase: true, required: true },
  name: { type: String, required: true },
  password: { type: String, required: true },
  imageURL: String,
  roles: { type: [String], enum: Object.values(Role), default: [Role.USER] },
  status: { 
    type: String, 
    enum: ["active", "banned"], 
    default: "active" 
  },
  resetOtp: { type: String, default: null },
  resetOtpExpire: { type: Date, default: null },
})

export const User = mongoose.model<IUSER>("User", userSchema)
