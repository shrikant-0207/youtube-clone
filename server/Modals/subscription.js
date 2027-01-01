import mongoose from "mongoose";

const subscriptionschema = mongoose.Schema(
  {
    subscriber: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    channelKey: { type: String, required: true },
    channelName: { type: String, default: "" },
    channelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
    },
  },
  {
    timestamps: true,
  }
);

subscriptionschema.index({ subscriber: 1, channelKey: 1 }, { unique: true });

export default mongoose.model("subscription", subscriptionschema);
