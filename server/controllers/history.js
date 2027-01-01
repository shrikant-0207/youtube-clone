import video from "../Modals/video.js";
import history from "../Modals/history.js";

export const handlehistory = async (req, res) => {
  const userId = req.dbUser._id;
  const { videoId } = req.params;
  try {
    await history.findOneAndUpdate(
      { viewer: userId, videoid: videoId },
      { $set: { likedon: new Date(), updatedAt: new Date() } },
      { upsert: true, new: true }
    );
    const updated = await video.findByIdAndUpdate(
      videoId,
      { $inc: { views: 1 } },
      { new: true }
    );
    return res.status(200).json({ history: true, views: updated?.views || 0 });
  } catch (error) {
    console.error("History error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const handleview = async (req, res) => {
  const { videoId } = req.params;
  try {
    const updated = await video.findByIdAndUpdate(
      videoId,
      { $inc: { views: 1 } },
      { new: true }
    );
    return res.status(200).json({ viewed: true, views: updated?.views || 0 });
  } catch (error) {
    console.error("View increment error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const getallhistoryVideo = async (req, res) => {
  const userId = req.dbUser._id;
  if (String(req.params.userId) !== String(userId)) {
    return res.status(403).json({ message: "Forbidden" });
  }
  try {
    const historyvideo = await history
      .find({ viewer: userId })
      .sort({ updatedAt: -1 })
      .populate({ path: "videoid", model: "videofiles" })
      .exec();
    return res.status(200).json(historyvideo.filter((item) => item.videoid));
  } catch (error) {
    console.error("Get history error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const removehistoryitem = async (req, res) => {
  const { id } = req.params;
  try {
    const existing = await history.findById(id);
    if (!existing) {
      return res.status(404).json({ message: "History item not found" });
    }
    if (String(existing.viewer) !== String(req.dbUser._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    await history.findByIdAndDelete(id);
    return res.status(200).json({ removed: true });
  } catch (error) {
    console.error("Remove history error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const clearhistory = async (req, res) => {
  const userId = req.dbUser._id;
  if (String(req.params.userId) !== String(userId)) {
    return res.status(403).json({ message: "Forbidden" });
  }
  try {
    await history.deleteMany({ viewer: userId });
    return res.status(200).json({ cleared: true });
  } catch (error) {
    console.error("Clear history error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};
