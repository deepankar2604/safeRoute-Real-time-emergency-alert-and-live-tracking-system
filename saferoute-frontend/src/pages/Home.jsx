import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import axios from "axios";

// Connect socket.io to backend server
const socket = io("http://localhost:4000", { transports: ["websocket"] });

const Home = () => {
  const navigate = useNavigate();
  const [isSharing, setIsSharing] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [accuracy, setAccuracy] = useState(null);
  const intervalRef = useRef(null);

  /* ──────────────────────────────
     🚨 START EMERGENCY ALERT
  ────────────────────────────── */
  const startSharing = async () => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user?._id) {
      alert("Please login first.");
      navigate("/login");
      return;
    }

    if (!navigator.geolocation) {
      alert("Your browser does not support GPS!");
      return;
    }

    setIsLocating(true);
    console.log("📡 Acquiring accurate GPS fix...");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const acc = pos.coords.accuracy; // in meters
        setAccuracy(acc);
        setIsLocating(false);

        console.log(`✅ GPS Locked: Lat=${lat}, Lon=${lon}, Accuracy=${acc}m`);

        try {
          // ✅ Step 1: Send Emergency Alert with accurate location
          const res = await axios.post(
            "http://localhost:4000/api/v1/emergency/alert",
            { lat, lon, userId: user._id },
            { headers: { "Content-Type": "application/json" } }
          );

          console.log("🚨 Emergency Alert Sent:", res.data);
          alert("🚨 Emergency alert sent! Contacts received your live location.");
        } catch (err) {
          console.error("❌ Failed to send alert:", err);
          alert("Failed to send emergency alert. Check backend/Twilio setup.");
          return;
        }

        // ✅ Step 2: Begin continuous live updates every 5s
        setIsSharing(true);
        intervalRef.current = setInterval(() => {
          navigator.geolocation.getCurrentPosition(
            (pos2) => {
              const lat2 = pos2.coords.latitude;
              const lon2 = pos2.coords.longitude;
              const acc2 = pos2.coords.accuracy;
              setAccuracy(acc2);
              socket.emit("sendLocation", { userId: user._id, lat: lat2, lon: lon2, acc: acc2 });
              console.log(`📍 Live update → Lat:${lat2}, Lon:${lon2} (±${acc2}m)`);
            },
            (err) => console.error("GPS update error:", err),
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
          );
        }, 5000);
      },
      (error) => {
        setIsLocating(false);
        console.error("❌ GPS Error:", error);
        alert("Please allow GPS access and try again.");
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  };

  /* ──────────────────────────────
     🛑 STOP SHARING (SEND SAFE ALERT)
  ────────────────────────────── */
  const stopSharing = async () => {
    clearInterval(intervalRef.current);
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user?._id) return;

    // Notify backend to stop tracking
    socket.emit("stopTracking", { userId: user._id });
    setIsSharing(false);

    try {
      // Send “I’m Safe” message
      const res = await axios.post(
        "http://localhost:4000/api/v1/emergency/safe",
        { userId: user._id },
        { headers: { "Content-Type": "application/json" } }
      );

      console.log("✅ Safe Alert Sent:", res.data);
      alert("✅ 'I'm Safe' message sent to your contacts.");
    } catch (err) {
      console.error("❌ Failed to send 'I'm Safe' alert:", err);
      alert("Failed to notify contacts that you’re safe.");
    }
  };

  /* ──────────────────────────────
     🧹 CLEANUP ON UNMOUNT
  ────────────────────────────── */
  useEffect(() => {
    return () => {
      clearInterval(intervalRef.current);
      socket.disconnect();
    };
  }, []);

  /* ──────────────────────────────
     🎨 UI RENDER
  ────────────────────────────── */
  return (
    <div className="flex flex-col h-screen">
      {/* Navbar */}
      <nav className="bg-blue-600 text-white p-4 flex justify-between items-center shadow-md">
        <h1
          className="text-xl font-bold cursor-pointer"
          onClick={() => navigate("/home")}
        >
          SafeRoute
        </h1>
        <div className="flex space-x-4">
          <button onClick={() => navigate("/contacts")} className="hover:text-gray-200">
            Contacts
          </button>
          <button
            onClick={() => {
              localStorage.removeItem("user");
              navigate("/login");
            }}
            className="bg-red-500 px-3 py-1 rounded hover:bg-red-600"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Section */}
      <div className="flex flex-1 items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-3xl font-semibold mb-8 text-gray-800">
            {isSharing
              ? "🚨 Sharing Live Location..."
              : "Press below if you are in danger"}
          </h2>

          {isLocating && <p className="text-gray-600 mb-4">📍 Locating your position...</p>}
          {accuracy && !isLocating && (
            <p className="text-gray-500 mb-2">GPS Accuracy: ±{accuracy.toFixed(0)} meters</p>
          )}

          {!isSharing ? (
            <button
              onClick={startSharing}
              disabled={isLocating}
              className={`${
                isLocating ? "bg-gray-400" : "bg-red-600 hover:bg-red-700"
              } text-white text-2xl font-bold py-8 px-16 rounded-full shadow-lg transition-transform transform hover:scale-110`}
            >
              {isLocating ? "📍 Locating..." : "🚨 START EMERGENCY"}
            </button>
          ) : (
            <button
              onClick={stopSharing}
              className="bg-green-600 hover:bg-green-700 text-white text-2xl font-bold py-8 px-16 rounded-full shadow-lg transition-transform transform hover:scale-110"
            >
              🛑 STOP SHARING
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
