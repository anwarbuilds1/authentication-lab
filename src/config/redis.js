const redis = require("redis");

const redisClient = redis.createClient({
  url: "redis://127.0.0.1:6379",
});

redisClient.on("error", (error) => {
  console.error("Redis Connection Error:", error);
});

const connectRedis = async () => {
  try {
    await redisClient.connect();
    console.log("Redis Connection Successfull");
  } catch (error) {
    console.error("Redis Connection Failed:", error.message);
    process.exit(1);
  }
};

module.exports = { redisClient, connectRedis };
