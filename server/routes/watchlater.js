import express from "express";
import {
  getallwatchlater,
  handlewatchlater,
  getwatchlaterstatus,
  removewatchlater,
} from "../controllers/watchlater.js";
import { optionalAuth, verifyAuth } from "../middleware/auth.js";

const routes = express.Router();

routes.get("/status/:videoId", optionalAuth, getwatchlaterstatus);
routes.get("/:userId", verifyAuth, getallwatchlater);
routes.post("/:videoId", verifyAuth, handlewatchlater);
routes.delete("/remove/:id", verifyAuth, removewatchlater);

export default routes;
