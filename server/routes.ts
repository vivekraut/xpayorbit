import type { Express } from "express";
import { createServer, type Server } from "node:http";

/**
 * Registers all /api routes on the given Express app.
 * Shared between the local Express server and the Vercel serverless function.
 */
export function setupRoutes(app: Express): void {
  // put application routes here
  // prefix all routes with /api
}

/**
 * Registers routes and creates an HTTP server (used for local development).
 */
export async function registerRoutes(app: Express): Promise<Server> {
  setupRoutes(app);
  const httpServer = createServer(app);
  return httpServer;
}
