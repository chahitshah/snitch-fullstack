
import { createClient } from "redis";
import { config } from "./config.js";

const redisClient = createClient({
    socket: {
        host: config.REDIS_HOST,
        port: config.REDIS_PORT,
        tls: config.REDIS_TLS === "true"
    },
    username: config.REDIS_USERNAME,
    password: config.REDIS_PASSWORD
});

redisClient.on("error", (err) => {
    console.error("Redis Client Error:", err);
});

await redisClient.connect();

console.log("Redis connected successfully");

export default redisClient;
