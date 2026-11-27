const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const Food = require("./models/Food");
const authRoutes = require("./routes/auth");
const { requireAuth, requireRole } = require("./middleware/auth");

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use("/api/auth", authRoutes);

// Test route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to FoodShare API",
    status: "Server is running"
  });
});

// List food listings
app.get("/api/foods", async (req, res) => {
  try {
    const foods = await Food.find().sort({ createdAt: -1 });
    return res.status(200).json({
      count: foods.length,
      foods
    });
  } catch (error) {
    console.error("Fetch foods error:", error.message);
    return res.status(500).json({
      message: "Failed to fetch food listings"
    });
  }
});

// Move a food listing through its request and pickup lifecycle.
app.patch("/api/foods/:id/status", requireAuth, async (req, res) => {
  const transitions = {
    requested: "available",
    picked_up: "requested"
  };
  const { status } = req.body;
  const expectedStatus = transitions[status];

  if (!expectedStatus) {
    return res.status(400).json({
      message: "Status must move from available to requested or requested to picked_up"
    });
  }

  const requiredRole = status === "requested" ? "user" : "donor";
  if (req.auth.role !== requiredRole) {
    return res.status(403).json({
      message: `A ${requiredRole} account is required for this action`
    });
  }

  if (!Food.db.base.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      message: "Invalid food listing ID"
    });
  }

  try {
    const food = await Food.findOneAndUpdate(
      {
        _id: req.params.id,
        status: expectedStatus,
        ...(status === "picked_up" ? { $or: [{ owner: req.auth.id }, { owner: null }] } : {})
      },
      { $set: { status } },
      { new: true, runValidators: true }
    );

    if (food) {
      return res.status(200).json({
        message: "Food listing status updated successfully",
        food
      });
    }

    const existingFood = await Food.exists({ _id: req.params.id });
    if (!existingFood) {
      return res.status(404).json({
        message: "Food listing not found"
      });
    }

    return res.status(409).json({
      message: status === "picked_up"
        ? "Only the donor who shared this listing can mark it as picked up"
        : "This listing has already changed or cannot move to that status"
    });
  } catch (error) {
    console.error("Update food status error:", error.message);
    return res.status(500).json({
      message: "Failed to update food listing status"
    });
  }
});

// Create a new food listing
app.post("/api/foods", requireAuth, requireRole("donor"), async (req, res) => {
  try {
    const { title, quantity, location, description, imageUrl } = req.body;

    const food = await Food.create({
      title,
      quantity,
      location,
      description,
      imageUrl,
      owner: req.auth.id
    });

    return res.status(201).json({
      message: "Food listing created successfully",
      food
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message
      });
    }

    console.error("Create food error:", error.message);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
});

// Start server after database connection
async function startServer() {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`FoodShare Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start FoodShare:", error.message);
    process.exit(1);
  }
}

startServer();
