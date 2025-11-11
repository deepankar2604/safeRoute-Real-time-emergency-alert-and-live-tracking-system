import asyncHandler from "express-async-handler";
import { Contact } from "../models/contactModel.js";

// ✅ Create a new contact
export const createContact = asyncHandler(async (req, res) => {
  const userId = req.user && req.user._id;
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  try {
    const count = await Contact.countDocuments({ user: userId });
    if (count >= 10)
      return res
        .status(400)
        .json({ message: "You can only have up to 10 emergency contacts." });

    const { name, phone, relation } = req.body;
    if (!name || !phone)
      return res
        .status(400)
        .json({ message: "Name and phone number are required." });

    const contact = await Contact.create({
      user: userId,
      name,
      phone,
      relation,
    });

    res.status(201).json({ success: true, contact });
  } catch (err) {
    console.error("❌ Error creating contact:", err);
    res
      .status(500)
      .json({ success: false, message: "Failed to add contact", error: err.message });
  }
});

// ✅ List all contacts for the logged-in user
export const listContacts = asyncHandler(async (req, res) => {
  const userId = req.user && req.user._id;
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  const contacts = await Contact.find({ user: userId }).sort({ createdAt: -1 });
  res.json({ success: true, contacts });
});

// ✅ Update a contact
export const updateContact = asyncHandler(async (req, res) => {
  const userId = req.user && req.user._id;
  const { id } = req.params;
  const contact = await Contact.findOne({ _id: id, user: userId });
  if (!contact)
    return res.status(404).json({ message: "Contact not found" });

  const { name, phone, relation } = req.body;
  contact.name = name ?? contact.name;
  contact.phone = phone ?? contact.phone;
  contact.relation = relation ?? contact.relation;

  await contact.save();
  res.json({ success: true, contact });
});

// ✅ Delete a contact
export const deleteContact = asyncHandler(async (req, res) => {
  const userId = req.user && req.user._id;
  const { id } = req.params;
  const contact = await Contact.findOneAndDelete({ _id: id, user: userId });
  if (!contact)
    return res.status(404).json({ message: "Contact not found" });

  res.json({ success: true, message: "Contact deleted successfully." });
});
