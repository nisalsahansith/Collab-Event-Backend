import mongoose, { Document, Schema } from "mongoose";

export interface IReport {
  userId: mongoose.Types.ObjectId;
  reason: string;
  date?: Date;
}

export interface IPost extends Document {
  _id: mongoose.Types.ObjectId;
  description: string;
  owner: mongoose.Types.ObjectId;
  imageURL?: string;
  tags?: string[];
  createdAt?: Date;
  updatedAt?: Date;
  likes: mongoose.Types.ObjectId[];
  reports: IReport[]; // <--- Added
}

const ReportSchema = new Schema<IReport>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    reason: { type: String, required: true },
    date: { type: Date, default: Date.now }
  },
  { _id: false } // report doesn't need its own id
);

const PostSchema = new Schema<IPost>(
  {
    description: { type: String, required: true },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    imageURL: String,
    tags: [String],
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    reports: { type: [ReportSchema], default: [] } // <--- Added
  },
  { timestamps: true }
);

export const Post = mongoose.model<IPost>("Post", PostSchema);
