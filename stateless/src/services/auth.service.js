const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("node:crypto");
const RefreshToken = require("../models/RefreshToekn");
const { access } = require("node:fs");

require("dotenv").config();

const registerUser = async (userData) => {
  const { name, email, password } = userData;
  const userExist = await User.findOne({ email });

  if (userExist) {
    throw new Error("User already exist.");
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
  });

  return {
    id: user._id,
    name: user.name,
    email: user.email,
  };
};

const generateAccessToken = (user) => {
  return jwt.sign({ userId: user._id }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES_IN,
  });
};

const generateRefreshToken = () => {
  return crypto.randomBytes(64).toString("hex");
};

const refreshAccessToken = async (rawRefreshToken) => {
  const tokenHash = hashRefreshToken(rawRefreshToken);
  const storedToken = await RefreshToken.findOne({ tokenHash });

  if (!storedToken) {
    throw new Error("Invalid refresh token");
  }

  if (storedToken.revokedAt) {
    throw new Error("Refresh token has been rovked");
  }

  if (storedToken.expiresAt <= new Date()) {
    throw new Error("Refresh token has expired");
  }

  const user = await User.findById(storedToken.user);
  if (!user) {
    throw new Error("User not found");
  }
  const newAccessToken = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken();
  const newTokenHash = hashRefreshToken(newRefreshToken);

  const revokedToken = await RefreshToken.findByIdAndUpdate(
    {
      _id: storedToken._id,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    },
    {
      $set: { revokedAt: new Date() },
    },
    {
      new: true,
    },
  );

  if (!revokedToken) {
    throw new Error("Refresh token already used or revoked");
  }

  await saveRefreshToken(user._id, newTokenHash);

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};

const hashRefreshToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

const saveRefreshToken = async (userId, token) => {
  const tokenHash = hashRefreshToken(token);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 1000);

  await RefreshToken.create({
    user: userId,
    tokenHash,
    expiresAt,
  });
};

const revokeRefreshToken = async (rawRefreshToken) => {
  const tokenHash = hashRefreshToken(rawRefreshToken);
  const token = await RefreshToken.findOneAndUpdate(
    {
      tokenHash,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    },
    { new: true },
  );
  return !!token;
};

const loginUser = async (email, password) => {
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    throw new Error("Invalid credentials.");
  }

  const isMatched = await bcrypt.compare(password, user.password);
  if (!isMatched) {
    throw new Error("Invalid credentials.");
  }
  return user;
};

const getUserProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error("User not found");
  }
  return {
    id: user._id,
    name: user.name,
    email: user.email,
  };
};

module.exports = {
  registerUser,
  loginUser,
  generateAccessToken,
  generateRefreshToken,
  getUserProfile,
  saveRefreshToken,
  refreshAccessToken,
  revokeRefreshToken,
};
