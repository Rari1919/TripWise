import express from "express";
import cors from "cors";
import tripsRoutes from "./routes/tripsRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || true
  })
);
app.use(express.json());

app.get("/", (_req, res) => {
  res.status(200).json({
    name: "TripWise API",
    status: "running",
    endpoints: ["/api/health", "/api/trips", "/api/trips/stats"]
  });
});

app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/trips", tripsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: "Unexpected server error." });
});

export default app;
