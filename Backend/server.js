
import express from "express";
import "dotenv/config";
import cors from "cors";
import helmet from "helmet";

import urlRoutes from "./routes/urlRoute.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import redirectRoutes from "./routes/redirectRoute.js";
import { connectRabbitMQ } from "./config/rabbitmq.js";

import connectDB from "./config/db.js";
import { connectRedis } from "./config/redis.js";

import { apiLimiter } from "./middleware/rateLimitMiddleware.js";

const app = express();

// Trust Nginx as the single proxy in front of Express
app.set("trust proxy", 1);

// Global middleware
app.use(express.json());
app.use(cors());
app.use(helmet());

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "URL Shortener API is running"
    });
});

// Root API
app.get("/", (req, res) => {
    res.send("Welcome to URL Shortener API");
});

// Apply rate limiting BEFORE mounting API routes
app.use("/api", apiLimiter);

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api", urlRoutes);

// Short URL redirection
app.use("/", redirectRoutes);

// Start application
const startServer = async () => {
    try {
        await connectDB();
        await connectRedis();
        await connectRabbitMQ();

        const PORT = process.env.PORT || 3000;

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
      console.error("Server startup failed:", error);
      process.exit(1);
}
};

startServer();
