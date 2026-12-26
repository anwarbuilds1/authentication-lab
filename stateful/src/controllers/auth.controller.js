const User = require("../models/User");
const {
  registerUser,
  loginUser,
  getUserProfile,
} = require("../services/auth.services");

const register = async (req, res) => {
  try {
    const user = await registerUser(req.body);
    return res.status(201).json({
      success: true,
      message: "User register successfully",
      data: user,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await loginUser(email, password);

    await new Promise((resolve, reject) => {
      req.session.regenerate((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    req.session.userId = user._id.toString();

    await new Promise((resolve, reject) => {
      req.session.save((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    return res.status(200).json({
      success: true,
      message: "login successful.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
    // req.session.userId = user._id.toString();
    // return res.status(200).json({
    //   success: true,
    //   message: "login successfull",
    //   user: {
    //     id: user._id,
    //     name: user.name,
    //     email: user.email,
    //   },
    // });
  } catch (error) {
    if (error.message === "Invalid email or password") {
      return res.status(401).json({
        success: false,
        message: error.message,
      });
    }
    return next(error);
  }
};

const logout = async (req, res, next) => {
  req.session.destroy((error) => {
    if (error) {
      return next(error);
    }
    res.clearCookie("connect.sid");

    return res.status(200).json({
      success: true,
      message: "logged out successfully",
    });
  });
};

const getProfile = async (req, res) => {
  try {
    const user = await getUserProfile(req.session.userId);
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
module.exports = { register, login, logout, getProfile };
