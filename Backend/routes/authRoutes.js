import express from "express";

import {
    signup,
    login,
    getMe
} from "../controllers/authController.js";

import protect from "../middleware/authMiddleware.js";
import { loginLimiter } from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", loginLimiter , login);

// Protected route
router.get("/me", protect, getMe);

export default router;
