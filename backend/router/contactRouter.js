import express from "express";
import {
  createContact,
  listContacts,
  updateContact,
  deleteContact,
} from "../controllers/contactController.js";
import { isPatientAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

// Get all contacts of logged-in user
router.get("/", isPatientAuthenticated, listContacts);

// Add new contact
router.post("/", isPatientAuthenticated, createContact);

// Update contact
router.put("/:id", isPatientAuthenticated, updateContact);

// Delete contact
router.delete("/:id", isPatientAuthenticated, deleteContact);

export default router;
