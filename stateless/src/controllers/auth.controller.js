const {
  registerUser,
  loginUser,
  generateAccessToken,
  getUserProfile,
  generateRefreshToken,
  saveRefreshToken,
  refreshAccessToken,
  revokeRefreshToken,
} = require("../services/auth.service");

const register = async (req, res) => {
  try {
    const user = await registerUser(req.body);
    return res.status(201).json({
      success: true,
      message: "User Created",
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: `failed to create user ${error.message}`,
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await loginUser(email, password);
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken();

    await saveRefreshToken(user._id, refreshToken);

    return res.status(200).json({
      success: true,
      message: "Login success",
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await getUserProfile(req.user.userId);
    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

const refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: "Refresh  token is required",
      });
    }
    const tokens = await refreshAccessToken(refreshToken);
    return res.status(200).json({
      success: true,
      message: "toekn refreshed successfully.",
      accessToken: tokens.accessToken,
      hashedRefreshToken: tokens.refreshToken,
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};

const logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    console.log("Request body:", req.body);
    console.log(refreshToken, "RT");
    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: "Refresh token is required",
      });
    }
    await revokeRefreshToken(refreshToken);
    return res
      .status(200)
      .json({ success: true, message: "Logout successfully" });
  } catch (error) {
    console.error("Logout error:", error);

    return res.status(500).json({
      success: false,
      message: `logout failed. ${error.message}`,
    });
  }
};

module.exports = { register, login, getProfile, refresh, logout };
