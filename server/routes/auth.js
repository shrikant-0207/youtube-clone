import express from "express";
import { login, updateprofile, getchannelprofile } from "../controllers/auth.js";
import { verifyAuth } from "../middleware/auth.js";

const routes = express.Router();

routes.post("/login", verifyAuth, login);
routes.patch("/update/:id", verifyAuth, updateprofile);
routes.get("/:id", getchannelprofile);

export default routes;
