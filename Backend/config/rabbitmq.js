import amqp from "amqplib";

let connection;
let channel;

const connectRabbitMQ = async () => {
    try {
        connection = await amqp.connect(process.env.RABBITMQ_URL);

        channel = await connection.createChannel();

        // Create a durable queue
        await channel.assertQueue("click_events", {
            durable: true
        });

        console.log("RabbitMQ connected successfully");

        connection.on("error", (error) => {
            console.error("RabbitMQ connection error:", error.message);
        });

        connection.on("close", () => {
            console.error("RabbitMQ connection closed");
        });

        return channel;

    } catch (error) {
    console.error("RabbitMQ connection failed:", error);
    throw error;
}
};

const getChannel = () => {
    if (!channel) {
        throw new Error("RabbitMQ channel is not initialized");
    }

    return channel;
};

export {
    connectRabbitMQ,
    getChannel
};
