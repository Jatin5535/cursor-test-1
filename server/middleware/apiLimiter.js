import rateLimit from "express-rate-limit";

/** General API rate limit (tune per deployment). */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Try again later." },
});

/** Stricter limit for heavier Yahoo Finance calls. */
export const stockLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many stock requests. Wait a minute and try again." },
});
