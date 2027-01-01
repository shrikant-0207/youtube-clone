import mongoose from "mongoose";

const videochema = mongoose.Schema(
  {
    videotitle: { type: String, required: true, maxlength: 150 },
    description: { type: String, default: "", maxlength: 5000 },
    category: { type: String, default: "All" },
    filename: { type: String, required: true },
    filetype: { type: String, required: true },
    filepath: { type: String, required: true },
    filesize: { type: String, required: true },
    cloudinaryPublicId: { type: String, default: "" },
    thumbnail: { type: String, default: "" },
    thumbnailPublicId: { type: String, default: "" },
    duration: { type: String, default: "" },
    videochanel: { type: String, required: true },
    Like: { type: Number, default: 0 },
    dislikes: { type: Number, default: 0 },
    views: { type: Number, default: 0 },
    uploader: { type: String },
    uploaderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("videofiles", videochema);
