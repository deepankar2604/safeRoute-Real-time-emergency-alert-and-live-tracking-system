import asyncHandler from "express-async-handler";
import { Contact } from "../models/contactModel.js";
import { sendSMS, sendWhatsApp } from "../services/notificationService.js";

export const sendAlert = asyncHandler(async (req, res) => {
  const user = req.user;
  const { lat, lng, message } = req.body;

  if (lat == null || lng == null)
    return res.status(400).json({ success: false, message: "Missing location data" });

  const contacts = await Contact.find({ user: user._id });
  if (!contacts.length)
    return res.status(400).json({ success: false, message: "No emergency contacts saved" });

  const mapLink = `https://www.google.com/maps?q=${lat},${lng}`;
  const alertMessage = `${message || "🚨 Emergency! Please help."}\nMy live location: ${mapLink}`;

  const results = [];
  for (const contact of contacts) {
    const to = contact.phone; // expect E.164 e.g. +15551234567

    // Try WhatsApp then SMS
    try {
      await sendWhatsApp(to, alertMessage);
      results.push({ to, channel: "whatsapp", status: "sent" });
    } catch (e) {
      results.push({ to, channel: "whatsapp", status: "failed", error: e.message });
    }

    try {
      await sendSMS(to, alertMessage);
      results.push({ to, channel: "sms", status: "sent" });
    } catch (e) {
      results.push({ to, channel: "sms", status: "failed", error: e.message });
    }
  }

  return res.json({ success: true, message: "Alert processed", results });
});
