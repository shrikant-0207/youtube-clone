import mongoose from "mongoose";

const userschema = mongoose.Schema({
  email: { type: String, required: true, unique: true },
  firebaseUid: { type: String, index: true },
  name: { type: String },
  channelname: { type: String },
  description: { type: String, default: "" },
  image: { type: String, default: "" },
  joinedon: { type: Date, default: Date.now },
});

export default mongoose.model("user", userschema);
