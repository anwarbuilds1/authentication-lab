const {
  register,
  login,
  getProfile,
} = require("../controllers/auth.controller");
const express = require("express");
const isAuthenticated = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", isAuthenticated, getProfile);

module.exports = router;
