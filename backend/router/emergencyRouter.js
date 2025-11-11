import express from "express";
import {
  sendEmergencyAlert,
  sendSafeAlert,
  getLiveLocation,
} from "../controllers/emergencyController.js";

const router = express.Router();

// 🚨 Send emergency alert (SMS + WhatsApp)
router.post("/alert", sendEmergencyAlert);

// ✅ Send “I’m Safe Now” alert (SMS + WhatsApp)
router.post("/safe", sendSafeAlert);

// 🗺️ Get live location for map tracking
router.get("/live/:userId", getLiveLocation);

export default router;
