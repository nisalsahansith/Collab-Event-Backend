import { Request, Response } from "express";
import axios from "axios";

const OPENROUTER_KEY = process.env.OPENROUTER_API_KEY;

export const generateDescription = async (req: Request, res: Response) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ message: "Prompt is required" });

    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "gpt-4o-mini", // or other models OpenRouter supports
        messages: [{ role: "user", content: prompt }],
        max_tokens: 150
      },
      {
        headers: {
          "Authorization": `Bearer ${OPENROUTER_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    const text = response.data?.choices?.[0]?.message?.content || "";
    res.status(200).json({ description: text.trim() });
  } catch (err: any) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ message: "AI generation failed", error: err.message });
  }
};


// Generate tags from text
export const generateTags = async (req: Request, res: Response) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: "Text is required" });

    // Send prompt to OpenRouter
    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "gpt-4o-mini", // or any OpenRouter-supported model
        messages: [
          {
            role: "system",
            content: "You are a helpful assistant that extracts relevant tags from text."
          },
          {
            role: "user",
            content: `Extract relevant tags from: ${text}`
          }
        ],
        max_tokens: 60
      },
      {
        headers: {
          "Authorization": `Bearer ${OPENROUTER_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    // Extract text from response
    const rawTags =
      response.data?.choices?.[0]?.message?.content ||
      response.data?.choices?.[0]?.text ||
      "";

    // Split into array, remove empty strings
    const tags = rawTags
      .split(/[,|\n]+/)
      .map((t: string) => t.trim())
      .filter((t: string) => t);

    res.status(200).json({ tags });
  } catch (err: any) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ message: "Failed to generate tags", error: err.message });
  }
};

// Generate image from prompt
export const generateImage = async (req: Request, res: Response) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ message: "Prompt is required" });

    const response = await axios.post(
      "https://openrouter.ai/api/v1/images/generations",
      {
        model: "gpt-image-1", // OpenRouter image model
        prompt,
        n: 1,
        size: "1024x1024"
      },
      {
        headers: {
          "Authorization": `Bearer ${OPENROUTER_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    const imageB64 = response.data?.data?.[0]?.b64_json;

    if (!imageB64) return res.status(500).json({ message: "No image generated" });

    res.status(200).json({ image: `data:image/png;base64,${imageB64}` });
  } catch (err: any) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ message: "AI image generation failed", error: err.message });
  }
};