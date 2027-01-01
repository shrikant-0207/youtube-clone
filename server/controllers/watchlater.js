import watchlater from "../Modals/watchlater.js";

export const handlewatchlater = async (req, res) => {
  const userId = req.dbUser._id;
  const { videoId } = req.params;
  try {
    const existing = await watchlater.findOne({
      viewer: userId,
      videoid: videoId,
    });
    if (existing) {
      await watchlater.findByIdAndDelete(existing._id);
      return res.status(200).json({ watchlater: false });
    } else {
      await watchlater.create({ viewer: userId, videoid: videoId });
      return res.status(200).json({ watchlater: true });
    }
  } catch (error) {
    console.error("Watch later error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const getwatchlaterstatus = async (req, res) => {
  const { videoId } = req.params;
  const userId = req.dbUser?._id;
  if (!userId) {
    return res.status(200).json({ watchlater: false });
  }
  try {
    const existing = await watchlater.findOne({
      viewer: userId,
      videoid: videoId,
    });
    return res.status(200).json({ watchlater: Boolean(existing) });
  } catch (error) {
    console.error("Watch later status error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const getallwatchlater = async (req, res) => {
  const userId = req.dbUser._id;
  if (String(req.params.userId) !== String(userId)) {
    return res.status(403).json({ message: "Forbidden" });
  }
  try {
    const watchlatervideo = await watchlater
      .find({ viewer: userId })
      .sort({ createdAt: -1 })
      .populate({ path: "videoid", model: "videofiles" })
      .exec();
    return res.status(200).json(watchlatervideo.filter((item) => item.videoid));
  } catch (error) {
    console.error("Get watch later error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const removewatchlater = async (req, res) => {
  const { id } = req.params;
  try {
    const existing = await watchlater.findById(id);
    if (!existing) {
      return res.status(404).json({ message: "Watch later entry not found" });
    }
    if (String(existing.viewer) !== String(req.dbUser._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    await watchlater.findByIdAndDelete(id);
    return res.status(200).json({ removed: true });
  } catch (error) {
    console.error("Remove watch later error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};
