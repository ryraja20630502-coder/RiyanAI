import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { agent } from "../controllers/agent.controller.js";

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// ==========================================
// MULTER CONFIG
// ==========================================

const upload = multer({
  dest: "uploads/",

  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },

  fileFilter: (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed."));
    }
  },
});

// ==========================================
// DOWNLOAD GENERATED FILE
// ==========================================

router.get("/download/:fileName", (req, res) => {
  try {
    const { fileName } = req.params;

    // Security check
    if (
      !fileName ||
      fileName.includes("/") ||
      fileName.includes("\\") ||
      fileName.includes("..")
    ) {
      return res.status(400).json({
        message: "Invalid file name",
      });
    }

    const filePath = path.join(__dirname, "../uploads", fileName);

    console.log("📥 DOWNLOAD REQUEST:", fileName);

    console.log("📁 FILE PATH:", filePath);

    // Check file exists
    if (!fs.existsSync(filePath)) {
      console.log("❌ FILE NOT FOUND:", filePath);

      return res.status(404).json({
        message: "File not found",
      });
    }

    console.log("✅ FILE FOUND — STARTING DOWNLOAD");

    res.download(filePath, fileName, (error) => {
      if (error) {
        console.error("❌ FILE DOWNLOAD ERROR:", error);

        if (!res.headersSent) {
          res.status(500).json({
            message: "Failed to download file",
          });
        }
      }
    });
  } catch (error) {
    console.error("❌ DOWNLOAD ROUTE ERROR:", error);

    return res.status(500).json({
      message: "Download failed",
    });
  }
});

// ==========================================
// CHAT ROUTE
// ==========================================

router.post("/chat", upload.single("file"), agent);

export default router;
