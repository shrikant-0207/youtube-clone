import express from "express";
import {
  togglesubscription,
  getsubscriptionstatus,
  getusersubscriptions,
  getsubscriptionfeed,
} from "../controllers/subscription.js";
import { optionalAuth, verifyAuth } from "../middleware/auth.js";

const routes = express.Router();

routes.get("/status/:channelKey", optionalAuth, getsubscriptionstatus);
routes.get("/user/:userId", verifyAuth, getusersubscriptions);
routes.get("/feed/:userId", verifyAuth, getsubscriptionfeed);
routes.post("/:channelKey", verifyAuth, togglesubscription);

export default routes;
