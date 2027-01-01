import mongoose from "mongoose";

const playlistschema = mongoose.Schema(
  {
    name: { type: String, required: true, maxlength: 100 },
    description: { type: String, default: "", maxlength: 1000 },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    isPublic: { type: Boolean, default: true },
    videos: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "videofiles",
      },
    ],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("playlist", playlistschema);
