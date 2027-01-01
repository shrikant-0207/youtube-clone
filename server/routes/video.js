import express from "express";
import {
  getallvideo,
  uploadvideo,
  updatevideo,
  searchvideos,
  getsuggestions,
  getchannelvideos,
  getvideobyid,
  deletevideo,
} from "../controllers/video.js";
import upload from "../filehelper/filehelper.js";
import { verifyAuth } from "../middleware/auth.js";

const routes = express.Router();

routes.post(
  "/upload",
  verifyAuth,
  upload.fields([
    { name: "file", maxCount: 1 },
    { name: "thumbnail", maxCount: 1 },
  ]),
  uploadvideo
);
routes.get("/getall", getallvideo);
routes.get("/search", searchvideos);
routes.get("/suggestions", getsuggestions);
routes.get("/channel/:id", getchannelvideos);
routes.get("/:id", getvideobyid);
routes.patch(
  "/:id",
  verifyAuth,
  upload.single("thumbnail"),
  updatevideo
);
routes.delete("/:id", verifyAuth, deletevideo);

export default routes;
