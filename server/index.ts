import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./db";
import { seedDatabase } from "./seed";
import { handleDemo } from "./routes/demo";
import * as productRoutes from "./routes/products";
import * as orderRoutes from "./routes/orders";
import * as authRoutes from "./routes/auth";
import * as uploadRoutes from "./routes/upload";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));

  // Initialize database connection and seed (non-blocking)
  connectDB()
    .then(() => {
      console.log("Database connected, seeding if needed...");
      return seedDatabase();
    })
    .catch((error) => {
      console.warn(
        "Database not connected. App will serve frontend but API calls will fail until MongoDB is available.",
        error.message
      );
    });

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Seed database endpoint
  app.post("/api/seed", async (_req, res) => {
    try {
      await seedDatabase();
      res.json({ success: true, message: "Database seeded successfully" });
    } catch (error) {
      console.error("Seed error:", error);
      res.status(500).json({ error: "Failed to seed database" });
    }
  });

  // Product routes
  app.get("/api/products", productRoutes.getActiveProducts);
  app.get("/api/products/admin/all", productRoutes.getAllProducts);
  app.get("/api/products/:id", productRoutes.getProduct);
  app.post("/api/products", productRoutes.createProduct);
  app.put("/api/products/:id", productRoutes.updateProduct);
  app.patch("/api/products/:id/toggle", productRoutes.toggleProductStatus);

  // Order routes
  app.get("/api/orders", orderRoutes.getAllOrders);
  app.get("/api/orders/:id", orderRoutes.getOrder);
  app.post("/api/orders", orderRoutes.createOrder);
  app.put("/api/orders/:id/status", orderRoutes.updateOrderStatus);
  app.get("/api/dashboard/stats", orderRoutes.getDashboardStats);

  // Auth routes
  app.post("/api/auth/login", authRoutes.login);
  app.post("/api/auth/verify", authRoutes.verifyToken);
  app.post("/api/auth/logout", authRoutes.logout);

  // Upload routes
  app.post("/api/upload", uploadRoutes.uploadImage);

  return app;
}
