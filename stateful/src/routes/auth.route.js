const express = require("express");
const {
  register,
  login,
  getProfile,
  logout,
} = require("../controllers/auth.controller");
const { isAuthenticated } = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", isAuthenticated, getProfile);

module.exports = router;
