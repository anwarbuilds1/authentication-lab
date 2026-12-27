const dotenv = require("dotenv");
const express = require("express");
const connectDB = require("./config/database");
const authRoutes = require("./routes/auth.routes");
const app = express();

app.use(express.json());
app.use("/api/auth", authRoutes);
const PORT = 5001 || process.env.PORT;
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(` Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error(`server startup failed, ${error.message}`);
    process.exit(1);
  }
};

startServer();
