import express from "express";
import {
  getallplaylists,
  getuserplaylists,
  getplaylistbyid,
  createplaylist,
  updateplaylist,
  deleteplaylist,
  togglevideoinplaylist,
} from "../controllers/playlist.js";
import { optionalAuth, verifyAuth } from "../middleware/auth.js";

const routes = express.Router();

routes.get("/all", getallplaylists);
routes.get("/user/:userId", optionalAuth, getuserplaylists);
routes.get("/:id", optionalAuth, getplaylistbyid);
routes.post("/", verifyAuth, createplaylist);
routes.patch("/:id", verifyAuth, updateplaylist);
routes.delete("/:id", verifyAuth, deleteplaylist);
routes.post("/:id/video", verifyAuth, togglevideoinplaylist);

export default routes;
