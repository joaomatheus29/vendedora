import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { publicOrigin, registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { stripeConnectRefreshHandler, stripeWebhookHandler } from "../payments";

async function startServer() {
  const app = express();
  const server = createServer(app);
  app.disable("x-powered-by");
  // O app só recebe tráfego pelo proxy da hospedagem, com número de saltos desconhecido.
  // Sem isto req.ip é o do proxy, e o limite de cadastros vale para todos os visitantes juntos.
  // O IP pode ser forjado pelo cliente: não usar para autorização.
  app.set("trust proxy", true);

  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader(
      "Permissions-Policy",
      "camera=(), microphone=(), geolocation=(), usb=(), accelerometer=(), gyroscope=()"
    );
    const forwardedProto = String(req.headers["x-forwarded-proto"] || "")
      .split(",")[0]
      .trim();
    if (
      process.env.NODE_ENV === "production" &&
      (req.secure || forwardedProto === "https")
    ) {
      res.setHeader(
        "Strict-Transport-Security",
        "max-age=31536000; includeSubDomains"
      );
    }
    next();
  });

  // The app is same-origin. Reject browser requests that try to mutate it
  // from another site; non-browser clients without Origin remain supported.
  app.use("/api/trpc", (req, res, next) => {
    if (req.method !== "POST") return next();
    const { origin } = req.headers;
    if (
      req.headers["sec-fetch-site"] === "cross-site" ||
      (origin && origin !== publicOrigin(req))
    ) {
      res.status(403).json({ error: "Origem não permitida" });
      return;
    }
    next();
  });

  // Stripe signatures are calculated over the exact request bytes. This route
  // must stay ahead of express.json so webhook verification remains valid.
  app.post(
    "/api/stripe/webhook",
    express.raw({ type: "application/json", limit: "2mb" }),
    stripeWebhookHandler
  );
  // Stripe redirects here when a single-use Account Link expires or is reused.
  app.get("/api/stripe/connect/refresh", stripeConnectRefreshHandler);
  // The MVP has no upload endpoint. Keep request bodies small by default.
  app.use(express.json({ limit: "2mb", strict: true }));
  app.use(express.urlencoded({ limit: "256kb", extended: false }));
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
      onError: ({ error, path }) => {
        if (error.code === "INTERNAL_SERVER_ERROR")
          console.error(`[API] ${path}:`, error.cause ?? error);
      },
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error("Invalid PORT");
  server.on("error", error => {
    console.error("Server failed:", error.message);
    process.exit(1);
  });
  server.listen(port, "0.0.0.0", () =>
    console.log(`Server listening on port ${port}`)
  );
}

startServer().catch(error => {
  console.error(error);
  process.exit(1);
});
