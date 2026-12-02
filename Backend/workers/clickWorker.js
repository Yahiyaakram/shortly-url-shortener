
import "dotenv/config";
import connectDB from "../config/db.js";
import {
    connectRabbitMQ,
    getChannel
} from "../config/rabbitmq.js";

import Click from "../models/Click.js";

const startClickWorker = async () => {
    try {
        // Connect to MongoDB
        await connectDB();

        // Connect to RabbitMQ
        await connectRabbitMQ();

        const channel = getChannel();

        // Process up to 10 messages at a time
        await channel.prefetch(10);

        console.log("Click worker is waiting for messages...");

        await channel.consume(
            "click_events",
            async (message) => {
                if (!message) return;

                try {
                    const clickEvent = JSON.parse(
                        message.content.toString()
                    );

                    // Save click event in MongoDB
                    await Click.create({
                        shortCode: clickEvent.shortCode,
                        clickedAt: clickEvent.clickedAt,
                        ip: clickEvent.ip,
                        userAgent: clickEvent.userAgent,
                        referrer: clickEvent.referrer
                    });

                    console.log(
                        "Click event saved:",
                        clickEvent.shortCode
                    );

                    // Confirm successful processing
                    channel.ack(message);

                } catch (error) {
                    console.error(
                        "Click worker processing error:",
                        error.message
                    );

                    // Requeue message if processing fails
                    channel.nack(message, false, true);
                }
            },
            {
                noAck: false
            }
        );

    } catch (error) {
        console.error("Click worker startup failed:", error);
        process.exit(1);
    }
};

startClickWorker();
