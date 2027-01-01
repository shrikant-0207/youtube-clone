import express from "express";
import {
  deletecomment,
  getallcomment,
  postcomment,
  editcomment,
  togglecommentlike,
} from "../controllers/comment.js";
import { verifyAuth } from "../middleware/auth.js";

const routes = express.Router();

routes.get("/:videoid", getallcomment);
routes.post("/postcomment", verifyAuth, postcomment);
routes.delete("/deletecomment/:id", verifyAuth, deletecomment);
routes.post("/editcomment/:id", verifyAuth, editcomment);
routes.post("/like/:id", verifyAuth, togglecommentlike);

export default routes;
