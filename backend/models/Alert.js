// backend/models/Alert.js
import mongoose from "mongoose";

const deliverySchema = new mongoose.Schema({
  channel: String,   // 'sms'|'whatsapp'|'email'
  to: String,
  status: { type: String, default: "pending" },
  error: { type: String, default: null },
  timestamp: { type: Date, default: Date.now }
});

const alertSchema = new mongoose.Schema({
  userId: { type: String, default: "anonymous" },
  message: String,
  latitude: Number,
  longitude: Number,
  deliveries: [deliverySchema]
}, { timestamps: true });

export default mongoose.model("Alert", alertSchema);
