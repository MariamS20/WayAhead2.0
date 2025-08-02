import express, { type Request, Response, NextFunction } from "express";
import { createServer } from "http";
import { router } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { emailScheduler } from "./services/emailScheduler";
import { storage } from "./storage";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

(async () => {
  app.use(router);
  const server = createServer(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  // Initialize default user
  async function initializeDefaultUser() {
    try {
      const user = await storage.getUser(1);
      if (!user) {
        await storage.createUser({
          name: "Demo User",
          struggle: "Getting organized",
          habits: ["Exercise", "Reading"],
          language: "English",
          selectedReligion: "none",
          religiousStreak: 0,
          lofiMusicEnabled: true,
          spotifyConnected: false,
          completedWorkouts: 0,
          workoutDays: [],
          contacts: [],
          scheduledEmails: [],
          gmailAuth: null
        });
        console.log("Default user created successfully");
      }
    } catch (error) {
      console.error("Error initializing default user:", error);
    }
  }

  await initializeDefaultUser();

  const port = parseInt(process.env.PORT || '5001', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();