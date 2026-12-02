import Url from "../models/Url.js";
import { redisClient } from "../config/redis.js";
import { getChannel } from "../config/rabbitmq.js";




// Publish click event to RabbitMQ
const publishClickEvent = (req, shortCode) => {
    try {
        const channel = getChannel();

        const clickEvent = {
            shortCode,
            clickedAt: new Date(),
            ip: req.ip,
            userAgent: req.get("user-agent"),
            referrer: req.get("referer") || null
        };

        channel.sendToQueue(
            "click_events",
            Buffer.from(JSON.stringify(clickEvent)),
            { persistent: true }
        );

    } catch (error) {
        console.error(
            "Failed to publish click event:",
            error.message
        );
    }
};

const redirectUrl = async (req, res) => {
    try {
        const { shortCode } = req.params;

        const cacheKey = `url:${shortCode}`;

        // Step 1: Check Redis cache
        const cachedUrl = await redisClient.get(cacheKey);

        if (cachedUrl) {
            console.log("Redis Cache HIT:", shortCode);

            // Increment click count in MongoDB
            const result = await Url.updateOne(
                {
                    shortCode,
                    $or: [
                        { expiresAt: null },
                        { expiresAt: { $gt: new Date() } }
                    ]
                },
                {
                    $inc: { clicks: 1 }
                }
            );

            // Check whether URL still exists and is valid
            if (result.matchedCount === 0) {
                await redisClient.del(cacheKey);

                return res.status(404).json({
                    success: false,
                    message: "Short URL not found or expired"
                });
            }

            return res.redirect(302, cachedUrl);
        }

        console.log("Redis Cache MISS:", shortCode);

        // Step 2: Search MongoDB and increment clicks
        const url = await Url.findOneAndUpdate(
            {
                shortCode,
                $or: [
                    { expiresAt: null },
                    { expiresAt: { $gt: new Date() } }
                ]
            },
            {
                $inc: { clicks: 1 }
            },
            {
                new: true
            }
        );

        // Step 3: Check whether URL exists
        if (!url) {
            return res.status(404).json({
                success: false,
                message: "Short URL not found or expired"
            });
        }

        // Step 4: Save original URL in Redis
        let ttl = 3600;

        if (url.expiresAt) {
            const remainingSeconds = Math.floor(
                (url.expiresAt.getTime() - Date.now()) / 1000
            );

            ttl = Math.min(ttl, remainingSeconds);
        }

        if (ttl > 0) {
            await redisClient.set(cacheKey, url.originalUrl, {
                EX: ttl
            });
        }

        // Step 5: Redirect to original URL
        return res.redirect(302, url.originalUrl);

    } catch (error) {
        console.error("URL redirection error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};



export { redirectUrl };
