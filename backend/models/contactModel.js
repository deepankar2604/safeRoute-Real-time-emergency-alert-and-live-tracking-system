import mongoose from "mongoose";

const contactSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: { type: String, required: true },
    phone: { type: String, required: true }, // E.164 format preferred (+91...)
    relation: { type: String },
  },
  { timestamps: true }
);

// ✅ Named export (matches { Contact } import)
export const Contact = mongoose.model("Contact", contactSchema);
