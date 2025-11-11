import express from "express";
import { dbConnection } from "./Database/dbConnection.js";
import { config } from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import { errorMiddleware } from "./middlewares/error.js";
import userRouter from "./router/userRouter.js";
import contactRouter from "./router/contactRouter.js";
import alertRoutes from "./router/alertRouter.js";
import rateLimit from "express-rate-limit";
import http from "http";
import { Server } from "socket.io";
import emergencyRouter from "./router/emergencyRouter.js";
import { getLiveLocation } from "./controllers/emergencyController.js";

config({ path: ".env" });

const app = express();
const server = http.createServer(app);

// ✅ Setup Socket.IO with proper CORS
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  },
});

// ✅ Socket.IO logic for real-time location tracking
io.on("connection", (socket) => {
  console.log("🟢 New client connected:", socket.id);

  // 📡 Receive live location updates
  socket.on("sendLocation", ({ userId, lat, lon }) => {
    if (userId && lat && lon) {
      io.emit(`locationUpdate:${userId}`, {
        lat,
        lon,
        timestamp: new Date(),
      });
      console.log(`📍 Live update from ${userId}: ${lat}, ${lon}`);
    }
  });

  // 🛑 Handle stop tracking event
  socket.on("stopTracking", ({ userId }) => {
    if (userId) {
      io.emit(`trackingStopped:${userId}`, {
        message: "User stopped sharing location.",
      });
      console.log(`🛑 Tracking stopped for user: ${userId}`);
    }
  });

  socket.on("disconnect", () => {
    console.log("🔴 Client disconnected:", socket.id);
  });
});

// ✅ Attach Socket.IO instance to requests
app.use((req, res, next) => {
  req.io = io;
  next();
});

// ✅ Core Middleware
app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ✅ Rate Limiter (avoid spam)
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }));

// ✅ Routes
app.use("/api/v1/user", userRouter);
app.use("/api/v1/contacts", contactRouter);
app.use("/api/v1/alert", alertRoutes);
app.use("/api/v1/emergency", emergencyRouter);

// Direct access to live location
app.get("/api/v1/emergency/live/:userId", getLiveLocation);

// ✅ Database connection
dbConnection();

// ✅ Health check
app.get("/", (req, res) => {
  res.send("🚀 SafeRoute backend is running successfully!");
});

// ✅ Global error handler
app.use(errorMiddleware);

export { app, server, io };
