// backend/controllers/emergencyController.js
import twilio from "twilio";
import dotenv from "dotenv";
import { Contact } from "../models/contactModel.js";

dotenv.config();

// Initialize Twilio client
const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// Temporary memory store for tracking (can replace with DB later)
const liveLocations = new Map();

/* ──────────────────────────────
   🚨 SEND EMERGENCY ALERT
──────────────────────────────── */
export const sendEmergencyAlert = async (req, res) => {
  try {
    const { lat, lon, userId } = req.body;

    if (!lat || !lon || !userId) {
      return res
        .status(400)
        .json({ success: false, message: "Missing location or userId" });
    }

    // Save latest location
    liveLocations.set(userId, { lat, lon, timestamp: new Date() });

    // Fetch user's contacts
    const contacts = await Contact.find({ user: userId });
    if (!contacts.length) {
      return res
        .status(404)
        .json({ success: false, message: "No emergency contacts found" });
    }

    // Build accurate Google Maps link
    const googleMapLink = `https://www.google.com/maps?q=${lat},${lon}`;

    // Message to send
    const message = `🚨 I am in danger! Please help me!\n\n📍 My exact location:\n${googleMapLink}\n\n– Sent via SafeRoute`;

    console.log(`🟢 Sending emergency alerts to ${contacts.length} contact(s)...`);

    const results = [];

    for (const contact of contacts) {
      const phone = contact.phone.trim();

      // ✅ WhatsApp message
      try {
        const wa = await client.messages.create({
          from: process.env.TWILIO_WHATSAPP_NUMBER,
          to: `whatsapp:${phone}`,
          body: message,
        });
        console.log(`✅ WhatsApp alert sent to ${phone}`);
        results.push({ to: phone, channel: "whatsapp", status: "sent", sid: wa.sid });
      } catch (err) {
        console.error(`❌ WhatsApp failed for ${phone}:`, err.message);
        results.push({ to: phone, channel: "whatsapp", status: "failed", error: err.message });
      }

      // ✅ SMS message
      try {
        const sms = await client.messages.create({
          from: process.env.TWILIO_PHONE_NUMBER,
          to: phone,
          body: message,
        });
        console.log(`✅ SMS alert sent to ${phone}`);
        results.push({ to: phone, channel: "sms", status: "sent", sid: sms.sid });
      } catch (err) {
        console.error(`❌ SMS failed for ${phone}:`, err.message);
        results.push({ to: phone, channel: "sms", status: "failed", error: err.message });
      }
    }

    return res.json({
      success: true,
      message: "Emergency alerts sent successfully.",
      results,
      location: { lat, lon },
    });
  } catch (err) {
    console.error("❌ Error in sendEmergencyAlert:", err);
    return res
      .status(500)
      .json({
        success: false,
        message: "Failed to send emergency alert",
        error: err.message,
      });
  }
};

/* ──────────────────────────────
   ✅ SEND “I AM SAFE” ALERT
──────────────────────────────── */
export const sendSafeAlert = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ success: false, message: "Missing userId" });
    }

    const contacts = await Contact.find({ user: userId });
    if (!contacts.length) {
      return res
        .status(404)
        .json({ success: false, message: "No emergency contacts found" });
    }

    const message = `✅ I am safe now. You can stop worrying.\n\n– SafeRoute`;

    const results = [];

    for (const contact of contacts) {
      const phone = contact.phone.trim();

      // WhatsApp
      try {
        const wa = await client.messages.create({
          from: process.env.TWILIO_WHATSAPP_NUMBER,
          to: `whatsapp:${phone}`,
          body: message,
        });
        console.log(`✅ WhatsApp safe alert sent to ${phone}`);
        results.push({ to: phone, channel: "whatsapp", status: "sent", sid: wa.sid });
      } catch (err) {
        console.error(`❌ WhatsApp safe failed for ${phone}:`, err.message);
        results.push({ to: phone, channel: "whatsapp", status: "failed", error: err.message });
      }

      // SMS
      try {
        const sms = await client.messages.create({
          from: process.env.TWILIO_PHONE_NUMBER,
          to: phone,
          body: message,
        });
        console.log(`✅ SMS safe alert sent to ${phone}`);
        results.push({ to: phone, channel: "sms", status: "sent", sid: sms.sid });
      } catch (err) {
        console.error(`❌ SMS safe failed for ${phone}:`, err.message);
        results.push({ to: phone, channel: "sms", status: "failed", error: err.message });
      }
    }

    return res.json({
      success: true,
      message: "'I'm Safe' messages sent successfully.",
      results,
    });
  } catch (err) {
    console.error("❌ Error in sendSafeAlert:", err);
    return res
      .status(500)
      .json({
        success: false,
        message: "Failed to send 'I'm Safe' alert",
        error: err.message,
      });
  }
};

/* ──────────────────────────────
   🗺️ GET LIVE LOCATION ENDPOINT
──────────────────────────────── */
export const getLiveLocation = (req, res) => {
  const { userId } = req.params;
  const location = liveLocations.get(userId);

  if (!location) {
    return res
      .status(404)
      .json({ success: false, message: "No live location found for this user" });
  }

  res.json({ success: true, ...location });
};
