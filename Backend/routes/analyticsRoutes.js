
import express from "express";

import {
    getAnalyticsSummary,
    getUrlAnalytics,
    getTopUrls
} from "../controllers/analyticsController.js";

const router = express.Router();

// Overall analytics
router.get("/summary", getAnalyticsSummary);

// Five most popular URLs
router.get("/top", getTopUrls);

// Analytics for an individual URL
router.get("/:shortCode", getUrlAnalytics);

export default router;
