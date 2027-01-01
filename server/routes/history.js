import express from "express";
import {
  getallhistoryVideo,
  handlehistory,
  handleview,
  removehistoryitem,
  clearhistory,
} from "../controllers/history.js";
import { verifyAuth } from "../middleware/auth.js";

const routes = express.Router();

routes.get("/:userId", verifyAuth, getallhistoryVideo);
routes.post("/views/:videoId", handleview);
routes.post("/:videoId", verifyAuth, handlehistory);
routes.delete("/remove/:id", verifyAuth, removehistoryitem);
routes.delete("/clear/:userId", verifyAuth, clearhistory);

export default routes;
