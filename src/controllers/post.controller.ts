import { Request, Response } from "express"
import { AUthRequest } from "../middleware/auth"
import cloudinary from "../config/cloudinary"
import { Post } from "../models/post.model"
import mongoose from "mongoose"
import { request } from "http"

interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

export const createPost = async (req: AUthRequest, res: Response) => {
  try {
    const { description, tags } = req.body
    let formattedTags = [];

    if (Array.isArray(tags)) {
      formattedTags = tags;
    } else if (typeof tags === "string") {
      formattedTags = tags.split(",").map((t) => t.trim());
    }
    let imageURL = ""

    if (req.file) {
      const result: any = await new Promise((resole, reject) => {
        const upload_stream = cloudinary.uploader.upload_stream(
          { folder: "posts" },
          (error, result) => {
            if (error) {
              return reject(error)
            }
            resole(result)
          }
        )
        upload_stream.end(req.file?.buffer)
      })
      imageURL = result.secure_url
    }
    
    const newPost = new Post({
      description,
      tags: formattedTags,
      imageURL,
      owner: req.user.sub 
    })
    await newPost.save()

    res.status(201).json({
      message: "Post created",
      data: newPost
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Fail to create post" })
  }
}

// http://localhost:5000/api/v1/post?page=1&limit=10
export const getAllPost = async (req: Request, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) | 1
    const limit = parseInt(req.query.limit as string) | 10
    const skip = (page - 1) * limit

    const posts = await Post.find()
      .populate("owner", "name email imageURL") // related model data
      .sort({ createdAt: -1 }) // change order
      .skip(skip) // ignore data for pagination
      .limit(limit) // data cound currently need

    const total = await Post.countDocuments()
    res.status(200).json({
      message: "Posts data",
      data: posts,
      totalPages: Math.ceil(total / limit),
      totalCount: total,
      page
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Failed to fetch posts" })
  }
}

// Last Task for go home
// http://localhost:5000/api/v1/post/me?page=1&limit=5
export const getMyPost = async (req: AUthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) | 1
    const limit = parseInt(req.query.limit as string) | 10
    const skip = (page - 1) * limit

    const posts = await Post.find({ owner: req.user.sub })
      .sort({ createdAt: -1 }) // change order
      .skip(skip) // ignore data for pagination
      .limit(limit) // data cound currently need

    const total = await Post.countDocuments({ owner: req.user.sub })

    res.status(200).json({
      message: "Posts data",
      data: posts,
      totalPages: Math.ceil(total / limit),
      totalCount: total,
      page
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Failed to fetch posts" })
  }
}

export const getPostsByUser = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    // ✅ validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    const posts = await Post.find({ owner: userId })
      .populate("owner", "name image") // adjust fields to your User model
      .sort({ createdAt: -1 })
      .lean();

    // ✅ ALWAYS return array
    return res.status(200).json(posts);
  } catch (err) {
    console.error("Get user posts error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

export const updatePost = async (req: AUthRequest, res: Response) => {
  const { postId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(postId)) {
    return res.status(400).json({ message: "Invalid post ID" });
  }

  try {
    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    // Check ownership
    if (post.owner.toString() !== req.user.sub) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    // Update description
    if (req.body.description) post.description = req.body.description;

    // Update tags
    if (req.body.tags) {
      if (Array.isArray(req.body.tags)) {
        post.tags = req.body.tags;
      } else if (typeof req.body.tags === "string") {
        post.tags = req.body.tags.split(",").map((t:any) => t.trim());
      }
    }

    // Update image if file uploaded
    if (req.file) {
    const result: any = await new Promise((resolve, reject) => {
      const upload_stream = cloudinary.uploader.upload_stream(
        { folder: "posts" },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        }
      );
      upload_stream.end(req.file!.buffer);
    });
    post.imageURL = result.secure_url;
  }

    await post.save();

    res.status(200).json({
      message: "Post updated",
      data: post,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update post" });
  }
};

export const deletePost = async (req: AUthRequest, res: Response) => {
  try {
    const postId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await Post.findById(postId);

    if (!post) return res.status(404).json({ message: "Post not found" });

    if (!post.owner) {
      return res.status(400).json({ message: "Post owner not defined" });
    }

    if (post.owner.toString() !== req.user.sub) {
      console.log(post.owner, req.user.sub)
      return res.status(403).json({ message: "Not authorized to delete this post" });
    }

    await post.deleteOne();

    return res.status(200).json({ message: "Post deleted successfully" });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

// post.controller.ts
export const toggleLikePost = async (req: AUthRequest, res: Response) => {
  try {
    const postId = req.params.id;
    const userId = req.user!.sub; // ✅ from auth middleware

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const alreadyLiked = post.likes.some(
      (id) => id.toString() === userId.toString()
    );

    if (alreadyLiked) {
      // UNLIKE
      post.likes = post.likes.filter(
        (id) => id.toString() !== userId.toString()
      );
    } else {
      // LIKE
      post.likes.push(userId);
    }

    await post.save();

    return res.json({
      likesCount: post.likes.length,
      liked: !alreadyLiked,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Like failed" });
  }
};
