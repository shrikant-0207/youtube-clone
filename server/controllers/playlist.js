import mongoose from "mongoose";
import playlist from "../Modals/playlist.js";

export const getallplaylists = async (req, res) => {
  try {
    const docs = await playlist
      .find({ isPublic: true })
      .sort({ updatedAt: -1 })
      .populate({ path: "owner", select: "name channelname image" })
      .populate({
        path: "videos",
        select: "videotitle thumbnail filepath duration views",
      })
      .lean();
    return res.status(200).json(docs);
  } catch (err) {
    console.error("Get all playlists error:", err);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const getuserplaylists = async (req, res) => {
  const { userId } = req.params;
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return res.status(200).json([]);
  }
  const isOwner = Boolean(req.dbUser && String(req.dbUser._id) === String(userId));
  try {
    const filter = isOwner ? { owner: userId } : { owner: userId, isPublic: true };
    const docs = await playlist
      .find(filter)
      .sort({ updatedAt: -1 })
      .populate({ path: "owner", select: "name channelname image" })
      .populate({
        path: "videos",
        select: "videotitle thumbnail filepath duration views",
      })
      .lean();
    return res.status(200).json(docs);
  } catch (err) {
    console.error("Get user playlists error:", err);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const getplaylistbyid = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ message: "Playlist not found" });
  }
  try {
    const doc = await playlist
      .findById(id)
      .populate({ path: "owner", select: "name channelname image" })
      .populate({
        path: "videos",
        populate: { path: "uploaderId", select: "name channelname image" },
      })
      .lean();
    if (!doc) {
      return res.status(404).json({ message: "Playlist not found" });
    }
    const isOwner = Boolean(
      req.dbUser && String(req.dbUser._id) === String(doc.owner?._id || doc.owner)
    );
    if (!doc.isPublic && !isOwner) {
      return res.status(403).json({ message: "This playlist is private" });
    }
    return res.status(200).json(doc);
  } catch (err) {
    console.error("Get playlist by id error:", err);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const createplaylist = async (req, res) => {
  const name = String(req.body.name || "").trim().slice(0, 100);
  const description = String(req.body.description || "").trim().slice(0, 1000);
  const isPublic = req.body.isPublic !== false;
  const initialVideoId = req.body.videoId;

  if (!name) {
    return res.status(400).json({ message: "Playlist name is required" });
  }
  try {
    const videos =
      initialVideoId && mongoose.Types.ObjectId.isValid(initialVideoId)
        ? [initialVideoId]
        : [];
    const created = await playlist.create({
      name,
      description,
      isPublic,
      owner: req.dbUser._id,
      videos,
    });
    const populated = await playlist
      .findById(created._id)
      .populate({ path: "owner", select: "name channelname image" })
      .populate({
        path: "videos",
        select: "videotitle thumbnail filepath duration views",
      })
      .lean();
    return res.status(201).json(populated);
  } catch (err) {
    console.error("Create playlist error:", err);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const updateplaylist = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ message: "Playlist not found" });
  }
  try {
    const doc = await playlist.findById(id);
    if (!doc) return res.status(404).json({ message: "Playlist not found" });
    if (String(doc.owner) !== String(req.dbUser._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    if (req.body.name !== undefined) {
      const name = String(req.body.name).trim().slice(0, 100);
      if (!name) return res.status(400).json({ message: "Name required" });
      doc.name = name;
    }
    if (req.body.description !== undefined) {
      doc.description = String(req.body.description).trim().slice(0, 1000);
    }
    if (req.body.isPublic !== undefined) {
      doc.isPublic = Boolean(req.body.isPublic);
    }
    await doc.save();
    return res.status(200).json(doc);
  } catch (err) {
    console.error("Update playlist error:", err);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const deleteplaylist = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ message: "Playlist not found" });
  }
  try {
    const doc = await playlist.findById(id);
    if (!doc) return res.status(404).json({ message: "Playlist not found" });
    if (String(doc.owner) !== String(req.dbUser._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    await playlist.findByIdAndDelete(id);
    return res.status(200).json({ deleted: true });
  } catch (err) {
    console.error("Delete playlist error:", err);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const togglevideoinplaylist = async (req, res) => {
  const { id } = req.params;
  const { videoId } = req.body;
  if (
    !mongoose.Types.ObjectId.isValid(id) ||
    !mongoose.Types.ObjectId.isValid(videoId)
  ) {
    return res.status(400).json({ message: "Valid playlist and video ID required" });
  }
  try {
    const doc = await playlist.findById(id);
    if (!doc) return res.status(404).json({ message: "Playlist not found" });
    if (String(doc.owner) !== String(req.dbUser._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const exists = doc.videos.some((v) => String(v) === String(videoId));
    if (exists) {
      doc.videos = doc.videos.filter((v) => String(v) !== String(videoId));
    } else {
      doc.videos.push(videoId);
    }
    await doc.save();
    return res.status(200).json({ added: !exists, count: doc.videos.length });
  } catch (err) {
    console.error("Toggle playlist video error:", err);
    return res.status(500).json({ message: "Something went wrong" });
  }
};
