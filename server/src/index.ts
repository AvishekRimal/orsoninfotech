import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env";
import { initializeSchema } from "./db/schema";
import { seedDatabaseIfEmpty } from "./db/seed";
import authRoutes from "./routes/auth";
import mediaRoutes from "./routes/media";
import statsRoutes from "./routes/stats";
import servicesRoutes from "./routes/services";
import projectsRoutes from "./routes/projects";
import coursesRoutes from "./routes/courses";
import blogsRoutes from "./routes/blogs";
import teamRoutes from "./routes/team";
import inquiriesRoutes from "./routes/inquiries";
import settingsRoutes from "./routes/settings";

const app = express();

app.use(
  cors({
    origin: [env.frontendUrl, "http://localhost:3000", "http://127.0.0.1:3000"],
    credentials: true,
  })
);
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "orsoninfotech-express-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/services", servicesRoutes);
app.use("/api/projects", projectsRoutes);
app.use("/api/courses", coursesRoutes);
app.use("/api/blogs", blogsRoutes);
app.use("/api/team", teamRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api", inquiriesRoutes);

// Multer & global error handler
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    void _next;
    console.error("Unhandled Express error:", err);
    res.status(400).json({ error: err.message || "Unexpected server error" });
  }
);

async function bootstrap() {
  try {
    await initializeSchema();
    await seedDatabaseIfEmpty();
    app.listen(env.port, () => {
      console.log(
        `[Express API] Running on http://127.0.0.1:${env.port} (MariaDB: ${env.db.host}:${env.db.port}/${env.db.database})`
      );
    });
  } catch (err) {
    console.error("[Express API] Failed to initialize MariaDB/server:", err);
    process.exit(1);
  }
}

bootstrap();
