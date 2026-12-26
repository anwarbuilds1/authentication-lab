require("dotenv").config();
const express = require("express");
const connectDB = require("./config/database");
const { connectRedis } = require("./config/redis");
const authRoutes = require("./routes/auth.route");
const session = require("express-session");
const { RedisStore } = require("connect-redis");
const { redisClient } = require("./config/redis");

const app = express();
app.use(express.json());
app.use(
  session({
    store: new RedisStore({
      client: redisClient,
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      maxAge: 1000 * 60 * 30,
    },
  }),
);

app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await connectRedis();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed", error.message);
    process.exit(1);
  }
};

startServer();
