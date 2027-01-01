import mongoose from "mongoose";
import users from "../Modals/Auth.js";
import video from "../Modals/video.js";
import subscription from "../Modals/subscription.js";

export const login = async (req, res) => {
  // req.dbUser is already verified and synced by verifyAuth middleware
  try {
    const dbUser = req.dbUser;
    const { name, image } = req.body;
    let changed = false;

    if (name && !dbUser.name) {
      dbUser.name = String(name).slice(0, 100);
      changed = true;
    }
    if (image && dbUser.image !== image) {
      dbUser.image = String(image).slice(0, 500);
      changed = true;
    }
    if (changed) await dbUser.save();

    return res.status(200).json({ result: dbUser });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const updateprofile = async (req, res) => {
  const { id: _id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(_id)) {
    return res.status(404).json({ message: "User unavailable..." });
  }
  if (String(req.dbUser._id) !== String(_id)) {
    return res.status(403).json({ message: "Not authorized to edit this channel" });
  }

  const channelname = String(req.body.channelname || "").trim().slice(0, 80);
  const description = String(req.body.description || "").trim().slice(0, 1000);
  if (!channelname) {
    return res.status(400).json({ message: "Channel name is required" });
  }

  try {
    const updatedata = await users.findByIdAndUpdate(
      _id,
      { $set: { channelname, description } },
      { new: true }
    );
    if (!updatedata) {
      return res.status(404).json({ message: "User not found" });
    }
    await video.updateMany(
      { $or: [{ uploaderId: _id }, { uploader: _id }] },
      { $set: { videochanel: channelname } }
    );
    return res.status(200).json(updatedata);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const getchannelprofile = async (req, res) => {
  const { id } = req.params;
  try {
    let channelUser = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      channelUser = await users.findById(id).select("-__v -firebaseUid").lean();
    }

    if (channelUser) {
      const channelVideos = await video
        .find({
          $or: [
            { uploaderId: channelUser._id },
            { uploader: String(channelUser._id) },
          ],
        })
        .lean();
      const subscriberCount = await subscription.countDocuments({
        $or: [
          { channelId: channelUser._id },
          { channelKey: String(channelUser._id) },
        ],
      });
      const totalViews = channelVideos.reduce(
        (sum, v) => sum + (Number(v.views) || 0),
        0
      );
      return res.status(200).json({
        ...channelUser,
        subscriberCount,
        videoCount: channelVideos.length,
        totalViews,
      });
    }

    const fallbackVideos = await video
      .find({ $or: [{ uploader: id }, { videochanel: id }] })
      .lean();
    if (fallbackVideos.length === 0) {
      return res.status(404).json({ message: "Channel not found" });
    }
    const subscriberCount = await subscription.countDocuments({
      channelKey: id,
    });
    const totalViews = fallbackVideos.reduce(
      (sum, v) => sum + (Number(v.views) || 0),
      0
    );
    return res.status(200).json({
      _id: id,
      channelname: fallbackVideos[0].videochanel || id,
      name: fallbackVideos[0].videochanel || id,
      description: "",
      image: "",
      joinedon: fallbackVideos[0].createdAt,
      subscriberCount,
      videoCount: fallbackVideos.length,
      totalViews,
    });
  } catch (error) {
    console.error("Channel profile error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};
