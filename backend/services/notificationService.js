import Twilio from "twilio";
import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config({ path: ".env" });

// ✅ Create Twilio client only if creds exist
const twilioClient =
  process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN
    ? Twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)
    : null;

// ✅ Create email transporter only if creds exist
const transporter =
  process.env.EMAIL_USER && process.env.EMAIL_PASS
    ? nodemailer.createTransport({
        service: "gmail",
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
      })
    : null;

// ✅ Send SMS
export async function sendSMS(to, body) {
  if (!twilioClient) throw new Error("Twilio not configured");
  return twilioClient.messages.create({
    body,
    from: process.env.TWILIO_PHONE_NUMBER,
    to,
  });
}

// ✅ Send WhatsApp
export async function sendWhatsApp(to, body) {
  if (!twilioClient) throw new Error("Twilio not configured");

  const toFormatted = to.startsWith("whatsapp:")
    ? to
    : `whatsapp:${to}`;

  return twilioClient.messages.create({
    body,
    from: process.env.TWILIO_WHATSAPP_NUMBER,
    to: toFormatted,
  });
}

// ✅ Send Email
export async function sendEmail(to, subject, text) {
  if (!transporter) throw new Error("Email not configured");
  return transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject,
    text,
  });
}
