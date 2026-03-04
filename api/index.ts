/**
 * Vercel Serverless Function — wraps the Express app so all /api/* requests
 * are handled by the same route logic used in local development.
 *
 * Vercel rewrites /api/(.*) → /api (this file) while preserving the original
 * request URL, so Express route matching works as expected.
 */
import express from "express";
import type { Request, Response, NextFunction } from "express";
import { setupRoutes } from "../server/routes";

const app = express();

// ── CORS ──────────────────────────────────────────────────────────────────────
app.use((req: Request, res: Response, next: NextFunction) => {
  const allowedOrigins = (process.env.ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  const origin = req.header("origin");
  const isLocalhost =
    origin?.startsWith("http://localhost:") ||
    origin?.startsWith("http://127.0.0.1:");

  if (origin && (allowedOrigins.includes(origin) || isLocalhost)) {
    res.header("Access-Control-Allow-Origin", origin);
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type");
    res.header("Access-Control-Allow-Credentials", "true");
  }

  if (req.method === "OPTIONS") {
    res.sendStatus(200);
    return;
  }

  next();
});

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// ── Application routes ────────────────────────────────────────────────────────
setupRoutes(app);

// ── Error handler ─────────────────────────────────────────────────────────────
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  const error = err as { status?: number; statusCode?: number; message?: string };
  const status = error.status ?? error.statusCode ?? 500;
  const message = error.message ?? "Internal Server Error";

  console.error("API error:", err);

  if (res.headersSent) {
    next(err);
    return;
  }

  res.status(status).json({ message });
});

export default app;
