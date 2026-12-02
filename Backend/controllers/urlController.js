    import Url from "../models/Url.js";
    import createShortUrl from "../services/urlServices.js";
    import { redisClient } from "../config/redis.js";

    const shortenUrl = async (req, res) => {
        try {
            const { originalUrl , expiresInDays } = req.body;

            // Check whether URL was provided
            if (!originalUrl || typeof originalUrl !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid URL"
                });
            }

            // Validate URL format
            let parsedUrl;

            try {
                parsedUrl = new URL(originalUrl);
            } catch {
                return res.status(400).json({
                    success: false,
                    message: "Invalid URL format"
                });
            }

            // Allow only HTTP and HTTPS
            if (!["http:", "https:"].includes(parsedUrl.protocol)) {
                return res.status(400).json({
                    success: false,
                    message: "Only HTTP and HTTPS URLs are allowed"
                });
            }

            // Validate optional expiration period
            if (
                expiresInDays !== undefined &&
                (!Number.isInteger(expiresInDays) ||
                expiresInDays < 1 ||
                expiresInDays > 365)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "expiresInDays must be an integer between 1 and 365"
                });
            }


            // Calculate expiration date
            let expiresAt = null;

            if (expiresInDays !== undefined) {
                expiresAt = new Date(
                    Date.now() + expiresInDays * 24 * 60 * 60 * 1000
                );
            }

            const url = await createShortUrl( parsedUrl.href,req.user?.id || null, expiresAt);

            return res.status(201).json({
                success: true,
                message: "Short URL created successfully",
                originalUrl: url.originalUrl,
                shortCode: url.shortCode,
                shortUrl: url.shortUrl,
                expiresAt: url.expiresAt
            });

        } catch (error) {
            console.error("Shorten URL error:", error);

            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    };


    const redirectUrl = async (req, res) => {
        try {
            const { shortCode } = req.params;

            const cacheKey = `url:${shortCode}`;

            // 1. Check Redis first
            const cachedUrl = await redisClient.get(cacheKey);

            if (cachedUrl) {
                console.log("Redis Cache Hit:", shortCode);

                const cachedData = JSON.parse(cachedUrl);

                // Check whether the URL has expired
                if (
                    cachedData.expiresAt &&
                    new Date(cachedData.expiresAt) <= new Date()
                ) {
                    await redisClient.del(cacheKey);

                    return res.status(410).json({
                        success: false,
                        message: "This short URL has expired"
                    });
                }

                await Url.updateOne(
                    { shortCode },
                    { $inc: { clicks: 1 } }
                );

                return res.redirect(302, cachedData.originalUrl);
            }

            console.log("Redis Cache Miss:", shortCode);

            // 2. If not in Redis, find it in MongoDB
            const url = await Url.findOne({ shortCode });

            if (!url) {
                return res.status(404).json({
                    success: false,
                    message: "Short URL not found"
                });
            }

            // 3. Check expiration
            if (url.expiresAt && url.expiresAt <= new Date()) {
                return res.status(410).json({
                    success: false,
                    message: "This short URL has expired"
                });
            }

            // 4. Save the result in Redis for future requests
            const cachedData = JSON.stringify({
                originalUrl: url.originalUrl,
                expiresAt: url.expiresAt
            });

            // Cache for one hour, or until the URL expires
            const oneHour = 60 * 60;
            let cacheTTL = oneHour;

            if (url.expiresAt) {
                const remainingSeconds = Math.floor(
                    (url.expiresAt.getTime() - Date.now()) / 1000
                );

                cacheTTL = Math.min(oneHour, remainingSeconds);
            }

            if (cacheTTL > 0) {
                await redisClient.setEx(cacheKey, cacheTTL, cachedData);
            }

            // 5. Increment click count
            await Url.updateOne(
                { shortCode },
                { $inc: { clicks: 1 } }
            );

            // 6. Redirect to original URL
            return res.redirect(302, url.originalUrl);

        } catch (error) {
            console.error("Redirect URL error:", error);

            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    };


    const getMyUrls = async (req, res) => {
    try {
        const urls = await Url.find({
            userId: req.user.id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: urls.length,
            urls
        });

    } catch (error) {
        console.error("Get my URLs error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your URLs"
        });
    }
};



const deleteMyUrl = async (req, res) => {
    try {
        const { shortCode } = req.params;

        const url = await Url.findOneAndDelete({
            shortCode,
            userId: req.user.id
        });

        if (!url) {
            return res.status(404).json({
                success: false,
                message: "URL not found or you are not authorized to delete it"
            });
        }
        
        // Remove the URL from Redis cache
        await redisClient.del(`url:${shortCode}`);

        return res.status(200).json({
            success: true,
            message: "URL deleted successfully"
        });

    } catch (error) {
        console.error("Delete URL error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete URL"
        });
    }
};

    export { shortenUrl , redirectUrl , getMyUrls  , deleteMyUrl};
