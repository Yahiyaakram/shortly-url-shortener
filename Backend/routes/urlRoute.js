import express from "express";
import { shortenUrl , getMyUrls,deleteMyUrl } from "../controllers/urlController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Create a short URL
router.post("/shorten", protect, shortenUrl);

// Get all URLs of logged-in user
router.get("/my-urls", protect, getMyUrls);

// Delete user's URL
// router.delete("/my-urls/:shortCode", protect, deleteMyUrl);
router.delete("/:shortCode", protect, deleteMyUrl);

export default router;
