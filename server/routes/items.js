import { Router } from "express";
import mongoose from "mongoose";
import Item from "../models/Item.js";

const router = Router();

function requireMongo(_req, res, next) {
  if (mongoose.connection.readyState === 1) return next();
  return res.status(503).json({
    error:
      "Database unavailable. Start MongoDB locally or set MONGODB_URI in server/.env",
  });
}

router.use(requireMongo);

router.get("/", async (_req, res, next) => {
  try {
    const items = await Item.find().sort({ createdAt: -1 }).lean();
    res.json(items);
  } catch (e) {
    next(e);
  }
});

const MAX_NAME = 200;

router.post("/", async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name || typeof name !== "string") {
      return res.status(400).json({ error: "name is required" });
    }
    const trimmed = name.trim();
    if (!trimmed.length) {
      return res.status(400).json({ error: "name cannot be empty" });
    }
    if (trimmed.length > MAX_NAME) {
      return res.status(400).json({ error: `name must be at most ${MAX_NAME} characters` });
    }
    const item = await Item.create({ name: trimmed });
    res.status(201).json(item);
  } catch (e) {
    next(e);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await Item.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ error: "not found" });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

export default router;
