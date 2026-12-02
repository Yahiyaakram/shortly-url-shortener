
import { createClient } from "redis";

const redisClient = createClient({
    url: process.env.REDIS_URL
});

// Handle Redis errors
redisClient.on("error", (error) => {
    console.error("Redis Error:", error);
});

redisClient.on("connect", () => {
    console.log("Redis is connecting...");
});

redisClient.on("ready", () => {
    console.log("Redis is ready!");
});

const connectRedis = async () => {
    try {
        await redisClient.connect();

        console.log("Redis connected successfully");

    } catch (error) {
        console.error("Redis connection failed:", error.message);
        throw error;
    }
};

export { redisClient, connectRedis };
