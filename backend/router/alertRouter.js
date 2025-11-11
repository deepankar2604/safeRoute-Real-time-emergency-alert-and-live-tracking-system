// backend/router/alertRouter.js
import express from "express";
import { sendAlert } from "../controllers/alertController.js";
import { isPatientAuthenticated } from "../middlewares/auth.js"; // your auth middleware

const router = express.Router();

router.post("/send", isPatientAuthenticated, sendAlert);

export default router;
  