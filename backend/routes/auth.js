const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { createToken, requireAuth } = require("../middleware/auth");

const router = express.Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role
  };
}

router.post("/signup", async (req, res) => {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const { name, email, password, role } = body;
  const normalizedName = typeof name === "string" ? name.trim() : "";
  const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

  if (normalizedName.length < 2 || normalizedName.length > 80) {
    return res.status(400).json({ message: "Name must be between 2 and 80 characters" });
  }
  if (normalizedEmail.length > 254 || !emailPattern.test(normalizedEmail)) {
    return res.status(400).json({ message: "Enter a valid email address" });
  }
  if (typeof password !== "string" || password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
    return res.status(400).json({ message: "Password must be between 8 and 72 characters" });
  }
  if (!["user", "donor"].includes(role)) {
    return res.status(400).json({ message: "Choose either a user or donor account" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
      role
    });

    return res.status(201).json({
      message: "Account created successfully",
      token: createToken(user),
      user: publicUser(user)
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    console.error("Sign-up error:", error.message);
    return res.status(500).json({ message: "Could not create your account" });
  }
});

router.post("/login", async (req, res) => {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!emailPattern.test(email) || !password) {
    return res.status(400).json({ message: "Enter your email and password" });
  }

  try {
    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Email or password is incorrect" });
    }

    return res.status(200).json({
      message: "Signed in successfully",
      token: createToken(user),
      user: publicUser(user)
    });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({ message: "Could not sign in" });
  }
});

router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.auth.id);
    if (!user) {
      return res.status(401).json({ message: "Account not found. Please sign in again." });
    }
    return res.status(200).json({ user: publicUser(user) });
  } catch (error) {
    console.error("Load account error:", error.message);
    return res.status(500).json({ message: "Could not load your account" });
  }
});

module.exports = router;
