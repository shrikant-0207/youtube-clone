import video from "../Modals/video.js";
import like from "../Modals/like.js";
import dislike from "../Modals/dislike.js";

export const handlelike = async (req, res) => {
  const userId = req.dbUser._id;
  const { videoId } = req.params;
  try {
    const [existingLike, existingDislike] = await Promise.all([
      like.findOne({ viewer: userId, videoid: videoId }),
      dislike.findOne({ viewer: userId, videoid: videoId }),
    ]);

    if (existingLike) {
      await like.findByIdAndDelete(existingLike._id);
      const updated = await video.findByIdAndUpdate(
        videoId,
        { $inc: { Like: -1 } },
        { new: true }
      );
      return res.status(200).json({
        liked: false,
        disliked: Boolean(existingDislike),
        likes: Math.max(0, updated?.Like || 0),
        dislikes: Math.max(0, updated?.dislikes || 0),
      });
    }

    const inc = { Like: 1 };
    if (existingDislike) {
      await dislike.findByIdAndDelete(existingDislike._id);
      inc.dislikes = -1;
    }
    await like.create({ viewer: userId, videoid: videoId });
    const updated = await video.findByIdAndUpdate(
      videoId,
      { $inc: inc },
      { new: true }
    );
    return res.status(200).json({
      liked: true,
      disliked: false,
      likes: Math.max(0, updated?.Like || 0),
      dislikes: Math.max(0, updated?.dislikes || 0),
    });
  } catch (error) {
    console.error("Like error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const handledislike = async (req, res) => {
  const userId = req.dbUser._id;
  const { videoId } = req.params;
  try {
    const [existingDislike, existingLike] = await Promise.all([
      dislike.findOne({ viewer: userId, videoid: videoId }),
      like.findOne({ viewer: userId, videoid: videoId }),
    ]);

    if (existingDislike) {
      await dislike.findByIdAndDelete(existingDislike._id);
      const updated = await video.findByIdAndUpdate(
        videoId,
        { $inc: { dislikes: -1 } },
        { new: true }
      );
      return res.status(200).json({
        liked: Boolean(existingLike),
        disliked: false,
        likes: Math.max(0, updated?.Like || 0),
        dislikes: Math.max(0, updated?.dislikes || 0),
      });
    }

    const inc = { dislikes: 1 };
    if (existingLike) {
      await like.findByIdAndDelete(existingLike._id);
      inc.Like = -1;
    }
    await dislike.create({ viewer: userId, videoid: videoId });
    const updated = await video.findByIdAndUpdate(
      videoId,
      { $inc: inc },
      { new: true }
    );
    return res.status(200).json({
      liked: false,
      disliked: true,
      likes: Math.max(0, updated?.Like || 0),
      dislikes: Math.max(0, updated?.dislikes || 0),
    });
  } catch (error) {
    console.error("Dislike error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const getlikestatus = async (req, res) => {
  const { videoId } = req.params;
  const userId = req.dbUser?._id;
  if (!userId) {
    return res.status(200).json({ liked: false, disliked: false });
  }
  try {
    const [existingLike, existingDislike] = await Promise.all([
      like.findOne({ viewer: userId, videoid: videoId }),
      dislike.findOne({ viewer: userId, videoid: videoId }),
    ]);
    return res.status(200).json({
      liked: Boolean(existingLike),
      disliked: Boolean(existingDislike),
    });
  } catch (error) {
    console.error("Like status error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const getallLikedVideo = async (req, res) => {
  const userId = req.dbUser._id;
  if (String(req.params.userId) !== String(userId)) {
    return res.status(403).json({ message: "Forbidden" });
  }
  try {
    const likevideo = await like
      .find({ viewer: userId })
      .sort({ createdAt: -1 })
      .populate({ path: "videoid", model: "videofiles" })
      .exec();
    return res.status(200).json(likevideo.filter((item) => item.videoid));
  } catch (error) {
    console.error("Get liked videos error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const removelikedvideo = async (req, res) => {
  const { id } = req.params;
  try {
    const existing = await like.findById(id);
    if (!existing) {
      return res.status(404).json({ message: "Liked entry not found" });
    }
    if (String(existing.viewer) !== String(req.dbUser._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    await like.findByIdAndDelete(id);
    await video.findByIdAndUpdate(existing.videoid, { $inc: { Like: -1 } });
    return res.status(200).json({ removed: true });
  } catch (error) {
    console.error("Remove liked video error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};
