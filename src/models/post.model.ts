import mongoose, { Document, Schema } from "mongoose"

export interface IPost extends Document {
  _id: mongoose.Types.ObjectId
  description: string
  owner: mongoose.Types.ObjectId
  imageURL?: string
  tags?: string[]
  createdAt?: Date
  updatedAt?: Date
  likes: mongoose.Types.ObjectId[];
}

const PostSchema = new Schema<IPost>(
  {
    description: { type: String, required: true },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    imageURL: String,
    tags: [String],
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  {
    timestamps: true
  }
)

export const Post = mongoose.model<IPost>("Post", PostSchema)
