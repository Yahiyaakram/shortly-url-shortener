import Url from "../models/Url.js";

// 1. Get overall analytics
const getAnalyticsSummary = async (req, res) => {
    try {
        const [totalUrls, clickResult, recentUrls] = await Promise.all([
            Url.countDocuments(),

            Url.aggregate([
                {
                    $group: {
                        _id: null,
                        totalClicks: { $sum: "$clicks" }
                    }
                }
            ]),

            Url.find()
                .sort({ createdAt: -1 })
                .limit(5)
                .select("originalUrl shortCode shortUrl clicks createdAt")
        ]);

        const totalClicks = clickResult[0]?.totalClicks || 0;

        return res.status(200).json({
            success: true,
            analytics: {
                totalUrls,
                totalClicks,
                averageClicksPerUrl:
                    totalUrls > 0
                        ? Number((totalClicks / totalUrls).toFixed(2))
                        : 0
            },
            recentUrls
        });

    } catch (error) {
        console.error("Analytics summary error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch analytics"
        });
    }
};


// 2. Get analytics for one short URL
const getUrlAnalytics = async (req, res) => {
    try {
        const { shortCode } = req.params;

        const url = await Url.findOne({ shortCode })
            .select("originalUrl shortCode shortUrl clicks createdAt updatedAt expiresAt");

        if (!url) {
            return res.status(404).json({
                success: false,
                message: "Short URL not found"
            });
        }

        return res.status(200).json({
            success: true,
            analytics: {
                originalUrl: url.originalUrl,
                shortCode: url.shortCode,
                shortUrl: url.shortUrl,
                totalClicks: url.clicks,
                createdAt: url.createdAt,
                updatedAt: url.updatedAt,
                expiresAt: url.expiresAt
            }
        });

    } catch (error) {
        console.error("URL analytics error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch URL analytics"
        });
    }
};


// 3. Get the five most popular URLs
const getTopUrls = async (req, res) => {
    try {
        const topUrls = await Url.find()
            .sort({ clicks: -1, createdAt: -1 })
            .limit(5)
            .select("originalUrl shortCode shortUrl clicks createdAt");

        return res.status(200).json({
            success: true,
            count: topUrls.length,
            topUrls
        });

    } catch (error) {
        console.error("Top URLs error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch popular URLs"
        });
    }
};

export {
    getAnalyticsSummary,
    getUrlAnalytics,
    getTopUrls
};
