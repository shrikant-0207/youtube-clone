import mongoose from "mongoose";
import video from "../Modals/video.js";
import like from "../Modals/like.js";
import dislike from "../Modals/dislike.js";
import comment from "../Modals/comment.js";
import history from "../Modals/history.js";
import watchlater from "../Modals/watchlater.js";
import subscription from "../Modals/subscription.js";
import { deleteMedia, uploadMedia } from "../services/storage.js";

function formatSeconds(sec) {
  if (!Number.isFinite(sec) || sec <= 0) return "";
  const total = Math.floor(sec);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}

export const uploadvideo = async (req, res) => {
  const videoFile = req.files?.file?.[0] || req.file;
  const thumbFile = req.files?.thumbnail?.[0];

  if (!videoFile) {
    return res
      .status(400)
      .json({ message: "Please upload a valid video file" });
  }

  try {
    const dbUser = req.dbUser;
    const uploadedVideo = await uploadMedia(videoFile.path, "video");
    const uploadedThumb = thumbFile
      ? await uploadMedia(thumbFile.path, "image")
      : null;

    const duration =
      String(req.body.duration || "").trim() ||
      (uploadedVideo?.duration ? formatSeconds(uploadedVideo.duration) : "");

    const newVideo = new video({
      videotitle: String(req.body.videotitle || videoFile.originalname)
        .trim()
        .slice(0, 150),
      description: String(req.body.description || "").trim().slice(0, 5000),
      category: String(req.body.category || "All").trim().slice(0, 40),
      filename: videoFile.originalname,
      filepath: uploadedVideo.url,
      cloudinaryPublicId: uploadedVideo.publicId || "",
      filetype: videoFile.mimetype,
      filesize: String(videoFile.size),
      thumbnail: uploadedThumb?.url || "",
      thumbnailPublicId: uploadedThumb?.publicId || "",
      duration,
      videochanel: dbUser.channelname || dbUser.name || "Channel",
      uploader: String(dbUser._id),
      uploaderId: dbUser._id,
    });

    const saved = await newVideo.save();
    return res.status(201).json({
      message: "File uploaded successfully",
      video: saved,
      storage: uploadedVideo.storage,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const updatevideo = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ message: "Video not found" });
  }

  try {
    const existing = await video.findById(id);
    if (!existing) {
      return res.status(404).json({ message: "Video not found" });
    }

    const ownerId = existing.uploaderId
      ? String(existing.uploaderId)
      : String(existing.uploader || "");
    if (ownerId !== String(req.dbUser._id)) {
      return res
        .status(403)
        .json({ message: "Not authorized to edit this video" });
    }

    if (req.body.videotitle !== undefined) {
      const title = String(req.body.videotitle).trim().slice(0, 150);
      if (!title) {
        return res.status(400).json({ message: "Title cannot be empty" });
      }
      existing.videotitle = title;
    }
    if (req.body.description !== undefined) {
      existing.description = String(req.body.description).trim().slice(0, 5000);
    }
    if (req.body.category !== undefined) {
      existing.category = String(req.body.category).trim().slice(0, 40);
    }

    const thumbFile = req.files?.thumbnail?.[0] || req.file;
    if (thumbFile) {
      const oldPub = existing.thumbnailPublicId;
      const oldPath = existing.thumbnail;
      const uploadedThumb = await uploadMedia(thumbFile.path, "image");
      existing.thumbnail = uploadedThumb.url;
      existing.thumbnailPublicId = uploadedThumb.publicId || "";
      if (oldPub || oldPath) {
        await deleteMedia(oldPub, oldPath, "image");
      }
    }

    const saved = await existing.save();
    return res.status(200).json(saved);
  } catch (error) {
    console.error("Update video error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const getallvideo = async (req, res) => {
  try {
    const { category, sort, q, page, limit } = req.query;
    const filter = {};

    if (category && category !== "All") {
      filter.category = String(category);
    }

    if (q && String(q).trim()) {
      const escaped = String(q)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [
        { videotitle: regex },
        { videochanel: regex },
        { description: regex },
        { category: regex },
      ];
    }

    const sortOption =
      sort === "views" ? { views: -1, createdAt: -1 } : { createdAt: -1 };

    // If page param is supplied, return paginated envelope
    if (page !== undefined) {
      const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
      const limitNum = Math.min(
        48,
        Math.max(1, parseInt(String(limit || "12"), 10) || 12)
      );
      const skip = (pageNum - 1) * limitNum;

      const [videos, total] = await Promise.all([
        video
          .find(filter)
          .sort(sortOption)
          .skip(skip)
          .limit(limitNum)
          .populate({ path: "uploaderId", select: "name channelname image" })
          .lean(),
        video.countDocuments(filter),
      ]);

      return res.status(200).json({
        videos,
        total,
        page: pageNum,
        limit: limitNum,
        hasMore: skip + videos.length < total,
      });
    }

    const files = await video
      .find(filter)
      .sort(sortOption)
      .populate({ path: "uploaderId", select: "name channelname image" })
      .lean();

    return res.status(200).json(files);
  } catch (error) {
    console.error("Get all video error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const searchvideos = async (req, res) => {
  try {
    const q = String(req.query.q || "").trim();
    if (!q) {
      return res.status(200).json([]);
    }
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const files = await video
      .find({
        $or: [
          { videotitle: regex },
          { videochanel: regex },
          { description: regex },
          { category: regex },
        ],
      })
      .sort({ views: -1, createdAt: -1 })
      .populate({ path: "uploaderId", select: "name channelname image" })
      .lean();

    return res.status(200).json(files);
  } catch (error) {
    console.error("Search error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const getsuggestions = async (req, res) => {
  try {
    const q = String(req.query.q || "").trim();
    if (!q) return res.status(200).json([]);
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const docs = await video
      .find({
        $or: [{ videotitle: regex }, { videochanel: regex }],
      })
      .sort({ views: -1 })
      .limit(6)
      .select("videotitle videochanel")
      .lean();

    const unique = [];
    const seen = new Set();
    for (const d of docs) {
      const key = d.videotitle.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push({ _id: d._id, title: d.videotitle, channel: d.videochanel });
      }
    }
    return res.status(200).json(unique);
  } catch (error) {
    console.error("Suggestions error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const getchannelvideos = async (req, res) => {
  try {
    const { id } = req.params;
    const conditions = [{ uploader: id }, { videochanel: id }];
    if (mongoose.Types.ObjectId.isValid(id)) {
      conditions.push({ uploaderId: id });
    }
    const files = await video
      .find({ $or: conditions })
      .sort({ createdAt: -1 })
      .populate({ path: "uploaderId", select: "name channelname image" })
      .lean();
    return res.status(200).json(files);
  } catch (error) {
    console.error("Channel videos error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const getvideobyid = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Video not found" });
    }
    const found = await video
      .findById(id)
      .populate({
        path: "uploaderId",
        select: "name channelname image description joinedon",
      })
      .lean();

    if (!found) {
      return res.status(404).json({ message: "Video not found" });
    }

    const channelKey = found.uploaderId?._id
      ? String(found.uploaderId._id)
      : found.uploader || found.videochanel;

    const subscriberCount = await subscription.countDocuments({
      $or: [
        ...(found.uploaderId?._id
          ? [{ channelId: found.uploaderId._id }]
          : []),
        { channelKey },
      ],
    });

    return res.status(200).json({
      ...found,
      channelKey,
      subscriberCount,
    });
  } catch (error) {
    console.error("Get video by id error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const deletevideo = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Video not found" });
    }
    const existing = await video.findById(id);
    if (!existing) {
      return res.status(404).json({ message: "Video not found" });
    }

    const ownerId = existing.uploaderId
      ? String(existing.uploaderId)
      : String(existing.uploader || "");
    if (ownerId !== String(req.dbUser._id)) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this video" });
    }

    await deleteMedia(existing.cloudinaryPublicId, existing.filepath, "video");
    if (existing.thumbnailPublicId || existing.thumbnail) {
      await deleteMedia(
        existing.thumbnailPublicId,
        existing.thumbnail,
        "image"
      );
    }

    await Promise.all([
      video.findByIdAndDelete(id),
      like.deleteMany({ videoid: id }),
      dislike.deleteMany({ videoid: id }),
      comment.deleteMany({ videoid: id }),
      history.deleteMany({ videoid: id }),
      watchlater.deleteMany({ videoid: id }),
    ]);

    return res.status(200).json({ deleted: true });
  } catch (error) {
    console.error("Delete video error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};
