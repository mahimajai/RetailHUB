import { RequestHandler } from "express";

// Simulated Cloudinary upload
export const uploadImage: RequestHandler = async (req, res) => {
  try {
    const { file } = req.body as any;

    if (!file) {
      res.status(400).json({ error: "No file provided" });
      return;
    }

    // In production, this would upload to Cloudinary
    // For now, we'll return a mock URL
    const mockUrl = `https://via.placeholder.com/300x300?text=Product+Image`;

    res.json({
      success: true,
      url: mockUrl,
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ error: "Upload failed" });
  }
};
