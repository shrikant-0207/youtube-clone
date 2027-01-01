import express from "express";
import {
  handlelike,
  handledislike,
  getlikestatus,
  getallLikedVideo,
  removelikedvideo,
} from "../controllers/like.js";
import { optionalAuth, verifyAuth } from "../middleware/auth.js";

const routes = express.Router();

routes.get("/status/:videoId", optionalAuth, getlikestatus);
routes.get("/:userId", verifyAuth, getallLikedVideo);
routes.post("/dislike/:videoId", verifyAuth, handledislike);
routes.post("/:videoId", verifyAuth, handlelike);
routes.delete("/remove/:id", verifyAuth, removelikedvideo);

export default routes;
