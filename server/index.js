import "dotenv/config";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import mongoose from "mongoose";
import itemRoutes from "./routes/items.js";
import stockRoutes from "./routes/stocks.js";
import { apiLimiter, stockLimiter } from "./middleware/apiLimiter.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/mern_app";
const isProd = process.env.NODE_ENV === "production";
const clientDist = path.join(__dirname, "../client/dist");

if (isProd) {
  app.set("trust proxy", 1);
}

app.use(
  helmet({
    contentSecurityPolicy: isProd
      ? {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com"],
            imgSrc: ["'self'", "data:"],
            connectSrc: ["'self'"],
          },
        }
      : false,
  })
);
app.use(compression());

const corsOrigin = process.env.CORS_ORIGIN;
app.use(
  cors(
    corsOrigin
      ? { origin: corsOrigin.split(",").map((s) => s.trim()), credentials: true }
      : { origin: true }
  )
);

app.use(express.json({ limit: "100kb" }));
app.use("/api", apiLimiter);

app.get("/api/health", (_req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbOk = dbState === 1;
  res.json({
    ok: true,
    env: isProd ? "production" : "development",
    mongo: dbOk ? "connected" : dbState === 2 ? "connecting" : "disconnected",
  });
});

app.use("/api/items", itemRoutes);
app.use("/api/stocks", stockLimiter, stockRoutes);

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.statusCode || err.status || 500;
  const message = err instanceof Error ? err.message : String(err);
  res.status(status).json({
    error: isProd ? "Server error" : message || "Server error",
  });
});

if (isProd) {
  app.use(express.static(clientDist, { index: false, maxAge: "1d" }));
  app.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(clientDist, "index.html"), (err) => {
      if (err) next(err);
    });
  });
}

const httpServer = app.listen(PORT, () => {
  console.log(
    `API ${isProd ? "(+ static)" : ""} on http://localhost:${PORT} [${isProd ? "production" : "development"}]`
  );
});
httpServer.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(
      `Port ${PORT} is already in use. Stop the other process or set PORT in server/.env`
    );
  } else {
    console.error(err);
  }
  process.exit(1);
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function connectMongo() {
  const maxAttempts = 30;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await mongoose.connect(MONGODB_URI);
      console.log("MongoDB connected");
      return;
    } catch (err) {
      if (attempt === maxAttempts) {
        console.error("MongoDB connection failed:", err.message);
        console.error(
          "From project root: npm run mongo (Docker), or set MONGODB_URI in server/.env (Atlas/local)."
        );
        return;
      }
      if (attempt === 1) {
        console.error("Waiting for MongoDB…", err.message);
      }
      await sleep(2000);
    }
  }
}

connectMongo();
