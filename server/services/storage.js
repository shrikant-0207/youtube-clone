import fs from "fs";
import path from "path";
import { v2 as cloudinary } from "cloudinary";

let configured = false;

function ensureCloudinaryConfig() {
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const api_key = process.env.CLOUDINARY_API_KEY?.trim();
  const api_secret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloud_name || !api_key || !api_secret) {
    return false;
  }

  if (!configured) {
    cloudinary.config({
      cloud_name,
      api_key,
      api_secret,
      secure: true,
    });
    configured = true;
  }
  return true;
}

export const isCloudinaryEnabled = () => ensureCloudinaryConfig();

function removeLocalFile(filePath) {
  if (!filePath) return;
  try {
    const abs = path.resolve(filePath);
    if (abs.startsWith(path.resolve("uploads")) && fs.existsSync(abs)) {
      fs.unlinkSync(abs);
    }
  } catch (err) {
    console.warn("[Storage] Could not remove temp file:", err.message);
  }
}

export async function uploadMedia(localPath, resourceType = "video") {
  if (!localPath) return null;

  if (ensureCloudinaryConfig()) {
    const folder =
      resourceType === "video" ? "yourtube/videos" : "yourtube/thumbnails";
    try {
      const result = await cloudinary.uploader.upload(localPath, {
        resource_type: resourceType,
        folder,
        ...(resourceType === "image"
          ? { transformation: [{ width: 1280, height: 720, crop: "limit", quality: "auto" }] }
          : {}),
      });
      removeLocalFile(localPath);
      return {
        url: result.secure_url,
        publicId: result.public_id,
        duration: result.duration || null,
        storage: "cloudinary",
      };
    } catch (err) {
      console.error("[Cloudinary] Upload failed, falling back to local disk:", err.message);
    }
  }

  return {
    url: localPath.replace(/\\/g, "/"),
    publicId: "",
    duration: null,
    storage: "local",
  };
}

export async function deleteMedia(publicId, localPath, resourceType = "video") {
  if (publicId && ensureCloudinaryConfig()) {
    try {
      await cloudinary.uploader.destroy(publicId, {
        resource_type: resourceType,
      });
    } catch (err) {
      console.warn("[Cloudinary] Delete failed:", err.message);
    }
  }

  if (localPath && !localPath.startsWith("http")) {
    removeLocalFile(localPath);
  }
}
