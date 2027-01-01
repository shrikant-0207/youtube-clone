"use strict";
import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDir = "uploads";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const safeName = path
      .basename(file.originalname)
      .replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(
      null,
      new Date().toISOString().replace(/:/g, "-") + "-" + safeName
    );
  },
});

const filefilter = (req, file, cb) => {
  if (file.fieldname === "thumbnail") {
    if (
      ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
        file.mimetype
      )
    ) {
      cb(null, true);
    } else {
      cb(null, false);
    }
    return;
  }

  if (
    file.mimetype === "video/mp4" ||
    file.mimetype === "video/webm" ||
    file.mimetype === "video/quicktime" ||
    file.mimetype.startsWith("video/")
  ) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

const upload = multer({
  storage,
  fileFilter: filefilter,
  limits: { fileSize: 100 * 1024 * 1024 },
});

export default upload;
