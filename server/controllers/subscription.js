import mongoose from "mongoose";
import subscription from "../Modals/subscription.js";
import video from "../Modals/video.js";

export const togglesubscription = async (req, res) => {
  const { channelKey } = req.params;
  const userId = req.dbUser._id;
  const channelName = String(req.body.channelName || channelKey).slice(0, 100);
  if (!channelKey) {
    return res.status(400).json({ message: "channelKey required" });
  }
  if (String(userId) === String(channelKey)) {
    return res.status(400).json({ message: "Cannot subscribe to yourself" });
  }
  try {
    const existing = await subscription.findOne({
      subscriber: userId,
      channelKey,
    });

    if (existing) {
      await subscription.findByIdAndDelete(existing._id);
    } else {
      await subscription.create({
        subscriber: userId,
        channelKey,
        channelName,
        channelId: mongoose.Types.ObjectId.isValid(channelKey)
          ? channelKey
          : undefined,
      });
    }

    const subscriberCount = await subscription.countDocuments({ channelKey });
    return res.status(200).json({
      subscribed: !existing,
      subscriberCount,
    });
  } catch (error) {
    console.error("Subscription toggle error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const getsubscriptionstatus = async (req, res) => {
  const { channelKey } = req.params;
  const userId = req.dbUser?._id;
  try {
    const subscriberCount = await subscription.countDocuments({ channelKey });
    let subscribed = false;
    if (userId) {
      const existing = await subscription.findOne({
        subscriber: userId,
        channelKey,
      });
      subscribed = Boolean(existing);
    }
    return res.status(200).json({ subscribed, subscriberCount });
  } catch (error) {
    console.error("Subscription status error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const getusersubscriptions = async (req, res) => {
  const userId = req.dbUser._id;
  if (String(req.params.userId) !== String(userId)) {
    return res.status(403).json({ message: "Forbidden" });
  }
  try {
    const subs = await subscription
      .find({ subscriber: userId })
      .sort({ createdAt: -1 })
      .populate({
        path: "channelId",
        select: "name channelname image description",
      })
      .lean();
    return res.status(200).json(subs);
  } catch (error) {
    console.error("Get user subscriptions error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const getsubscriptionfeed = async (req, res) => {
  const userId = req.dbUser._id;
  if (String(req.params.userId) !== String(userId)) {
    return res.status(403).json({ message: "Forbidden" });
  }
  try {
    const subs = await subscription.find({ subscriber: userId }).lean();
    if (subs.length === 0) {
      return res.status(200).json([]);
    }
    const keys = subs.map((s) => s.channelKey);
    const objectIds = subs.map((s) => s.channelId).filter(Boolean);
    const names = subs.map((s) => s.channelName).filter(Boolean);

    const feed = await video
      .find({
        $or: [
          { uploader: { $in: keys } },
          ...(objectIds.length ? [{ uploaderId: { $in: objectIds } }] : []),
          ...(names.length ? [{ videochanel: { $in: names } }] : []),
        ],
      })
      .sort({ createdAt: -1 })
      .populate({ path: "uploaderId", select: "name channelname image" })
      .lean();

    return res.status(200).json(feed);
  } catch (error) {
    console.error("Subscription feed error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};
