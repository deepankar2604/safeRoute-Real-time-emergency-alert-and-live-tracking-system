import { useState, useEffect } from "react";
import API from "../api/axios";
import { useNavigate } from "react-router-dom";

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [newContact, setNewContact] = useState({ name: "", phone: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const res = await API.get("/api/v1/contacts");
      // Backend may return { contacts: [...] } or just an array — handle both
      const data = Array.isArray(res.data) ? res.data : res.data.contacts;
      setContacts(data || []);
    } catch (err) {
      console.error("Failed to load contacts:", err);
      setError("Failed to fetch contacts. Please check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const addContact = async () => {
    if (contacts.length >= 10) return alert("You can only have 10 contacts!");
    try {
      await API.post("/api/v1/contacts", newContact);
      setNewContact({ name: "", phone: "" });
      fetchContacts();
    } catch (err) {
      alert("Failed to add contact");
      console.error(err);
    }
  };

  const removeContact = async (id) => {
    try {
      await API.delete(`/api/v1/contacts/${id}`);
      fetchContacts();
    } catch (err) {
      alert("Failed to delete contact");
      console.error(err);
    }
  };

  if (loading) return <div className="text-white p-6">Loading contacts...</div>;
  if (error) return <div className="text-red-500 p-6">{error}</div>;

  return (
    <div className="p-6 text-white bg-gray-900 min-h-screen">
      <h1 className="text-3xl font-bold text-red-400 mb-4">Emergency Contacts</h1>

      <div className="flex flex-wrap gap-2 mb-4">
        <input
          type="text"
          placeholder="Name"
          value={newContact.name}
          onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
          className="p-2 bg-gray-800 rounded-md"
        />
        <input
          type="text"
          placeholder="Phone"
          value={newContact.phone}
          onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
          className="p-2 bg-gray-800 rounded-md"
        />
        <button
          onClick={addContact}
          className="bg-red-500 px-4 py-2 rounded-md hover:bg-red-600"
        >
          Add
        </button>
      </div>

      {contacts.length === 0 ? (
        <p>No contacts saved yet.</p>
      ) : (
        contacts.map((c) => (
          <div
            key={c._id}
            className="flex justify-between items-center bg-gray-800 rounded-md p-3 mb-2"
          >
            <span>{c.name} — {c.phone}</span>
            <button
              onClick={() => removeContact(c._id)}
              className="text-red-400 hover:text-red-500"
            >
              Remove
            </button>
          </div>
        ))
      )}

      <button
        onClick={() => navigate("/home")}
        className="mt-5 bg-red-500 px-6 py-2 rounded-md hover:bg-red-600"
      >
        Continue to Home
      </button>
    </div>
  );
}
