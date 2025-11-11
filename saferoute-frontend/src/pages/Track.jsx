// src/pages/Track.jsx
import React, { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { io } from "socket.io-client";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

const socket = io("http://localhost:4000");

// ✅ Helper to update map view only when first fix or significant change
const LiveMarker = ({ location }) => {
  const map = useMap();
  const hasCentered = useRef(false);

  useEffect(() => {
    if (location && !hasCentered.current) {
      map.setView([location.lat, location.lon], 16);
      hasCentered.current = true;
    }
  }, [location, map]);

  return location ? (
    <Marker position={[location.lat, location.lon]}>
      <Popup>
        🚶 <b>Live Location</b>
        <br />
        Lat: {location.lat.toFixed(5)} <br />
        Lon: {location.lon.toFixed(5)}
      </Popup>
    </Marker>
  ) : null;
};

const Track = () => {
  const { userId } = useParams();
  const [location, setLocation] = useState(null);
  const [stopped, setStopped] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    console.log("🛰️ Listening for updates for user:", userId);

    // ✅ Receive live updates
    socket.on(`locationUpdate:${userId}`, (data) => {
      console.log("📍 Received location update:", data);
      if (!stopped) {
        setLocation({ lat: data.lat, lon: data.lon });
        setLastUpdated(new Date().toLocaleTimeString());
      }
    });

    // ✅ Detect when tracking stops
    socket.on(`trackingStopped:${userId}`, () => {
      console.log("🛑 Tracking stopped for user:", userId);
      setStopped(true);
    });

    // Cleanup on unmount
    return () => {
      socket.off(`locationUpdate:${userId}`);
      socket.off(`trackingStopped:${userId}`);
      socket.disconnect();
    };
  }, [userId, stopped]);

  return (
    <div className="h-screen w-full bg-gray-100 flex flex-col items-center justify-center">
      <h1 className="text-3xl font-bold mb-3">
        {stopped ? "🛑 Tracking Ended" : "🚨 Live Tracking Mode"}
      </h1>

      {stopped ? (
        <div className="text-center p-4">
          <p className="text-gray-700 text-lg mb-4">
            The user has marked themselves <b>safe</b>. Tracking has been
            stopped.
          </p>
          {location && (
            <p className="text-gray-600 text-sm">
              Last known location: <br />
              <span className="font-mono">
                Lat {location.lat.toFixed(5)}, Lon {location.lon.toFixed(5)}
              </span>
            </p>
          )}
          <p className="text-green-600 font-semibold text-xl mt-4">
            ✅ The user is SAFE.
          </p>
        </div>
      ) : location ? (
        <div className="w-full flex flex-col items-center">
          <MapContainer
            center={[location.lat, location.lon]}
            zoom={16}
            style={{
              height: "80vh",
              width: "90%",
              borderRadius: "12px",
              boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
            }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <LiveMarker location={location} />
          </MapContainer>
          {lastUpdated && (
            <p className="text-sm text-gray-500 mt-2">
              Last update: {lastUpdated}
            </p>
          )}
        </div>
      ) : (
        <p className="text-gray-600 text-lg mt-10">
          ⏳ Waiting for live location updates...
        </p>
      )}
    </div>
  );
};

export default Track;
