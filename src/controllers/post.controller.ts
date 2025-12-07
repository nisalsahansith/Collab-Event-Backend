import { Request, Response } from "express"
import { AUthRequest } from "../middleware/auth"
import cloudinary from "../config/cloudinary"
import { Post } from "../models/post.model"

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
      .populate("owner", "name email") // related model data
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
