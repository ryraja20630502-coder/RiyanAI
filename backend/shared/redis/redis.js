import Redis from "ioredis";

const redis = new Redis(process.env.REDIS_URL || "redis://127.0.0.1:6379", {
  maxRetriesPerRequest: 3,
  retryStrategy(times) {
    const delay = Math.min(times * 500, 3000);
    return delay;
  },
});

redis.on("connect", () => {
  console.log("🔴 Redis connecting...");
});

redis.on("ready", () => {
  console.log("✅ Redis connected and ready");
});

redis.on("error", (error) => {
  console.error("⚠️ Redis error:", error.message);
});

redis.on("close", () => {
  console.log("⚠️ Redis connection closed");
});

redis.on("reconnecting", (delay) => {
  console.log(`🔄 Redis reconnecting in ${delay}ms...`);
});

export default redis;