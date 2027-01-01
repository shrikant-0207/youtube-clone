import comment from "../Modals/comment.js";
import mongoose from "mongoose";

export const postcomment = async (req, res) => {
  const dbUser = req.dbUser;
  const commentbody = String(req.body.commentbody || "").trim().slice(0, 2000);
  const videoid = req.body.videoid;
  if (!commentbody || !mongoose.Types.ObjectId.isValid(videoid)) {
    return res.status(400).json({ message: "Comment text and valid video ID required" });
  }

  try {
    const created = await new comment({
      videoid,
      userid: dbUser._id,
      commentbody,
      usercommented: dbUser.channelname || dbUser.name || "User",
      userimage: dbUser.image || "",
    }).save();
    const populated = await comment
      .findById(created._id)
      .populate({ path: "userid", select: "name image channelname" })
      .lean();
    return res.status(201).json({ comment: true, data: populated });
  } catch (error) {
    console.error("Post comment error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const getallcomment = async (req, res) => {
  const { videoid } = req.params;
  const sort =
    req.query.sort === "top"
      ? { likes: -1, commentedon: -1 }
      : { commentedon: -1 };
  try {
    const commentvideo = await comment
      .find({ videoid })
      .sort(sort)
      .populate({ path: "userid", select: "name image channelname" })
      .lean();
    return res.status(200).json(commentvideo);
  } catch (error) {
    console.error("Get comment error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const deletecomment = async (req, res) => {
  const { id: _id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(_id)) {
    return res.status(404).json({ message: "Comment unavailable" });
  }
  try {
    const existing = await comment.findById(_id);
    if (!existing) {
      return res.status(404).json({ message: "Comment not found" });
    }
    if (String(existing.userid) !== String(req.dbUser._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    await comment.findByIdAndDelete(_id);
    return res.status(200).json({ comment: true });
  } catch (error) {
    console.error("Delete comment error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const editcomment = async (req, res) => {
  const { id: _id } = req.params;
  const commentbody = String(req.body.commentbody || "").trim().slice(0, 2000);
  if (!mongoose.Types.ObjectId.isValid(_id)) {
    return res.status(404).json({ message: "Comment unavailable" });
  }
  if (!commentbody) {
    return res.status(400).json({ message: "Comment cannot be empty" });
  }
  try {
    const existing = await comment.findById(_id);
    if (!existing) {
      return res.status(404).json({ message: "Comment not found" });
    }
    if (String(existing.userid) !== String(req.dbUser._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    existing.commentbody = commentbody;
    await existing.save();
    return res.status(200).json(existing);
  } catch (error) {
    console.error("Edit comment error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const togglecommentlike = async (req, res) => {
  const { id } = req.params;
  const userId = req.dbUser._id;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid request" });
  }
  try {
    const doc = await comment.findById(id);
    if (!doc) {
      return res.status(404).json({ message: "Comment not found" });
    }
    const alreadyLiked = doc.likedBy.some((u) => String(u) === String(userId));
    if (alreadyLiked) {
      doc.likedBy = doc.likedBy.filter((u) => String(u) !== String(userId));
    } else {
      doc.likedBy.push(userId);
    }
    doc.likes = doc.likedBy.length;
    await doc.save();
    return res.status(200).json({ liked: !alreadyLiked, likes: doc.likes });
  } catch (error) {
    console.error("Comment like error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};
