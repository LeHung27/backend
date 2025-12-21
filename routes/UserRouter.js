const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const router = express.Router();

// Middleware to check if user is authenticated
const requireAuth = (request, response, next) => {
  if (!request.session || !request.session.userId) {
    return response.status(401).send({ error: "Unauthorized" });
  }
  next();
};

// POST /user - Register a new user (no auth required)
router.post("/", async (request, response) => {
  try {
    console.log("POST /user request received");
    console.log("Body:", request.body);
    
    const { login_name, password, first_name, last_name, location, description, occupation } = request.body;

    // Validate required fields
    if (!login_name || !login_name.trim()) {
      console.log("Error: login_name is required");
      return response.status(400).send({ error: "login_name is required" });
    }
    if (!password || !password.trim()) {
      console.log("Error: password is required");
      return response.status(400).send({ error: "password is required" });
    }
    if (!first_name || !first_name.trim()) {
      console.log("Error: first_name is required");
      return response.status(400).send({ error: "first_name is required" });
    }
    if (!last_name || !last_name.trim()) {
      console.log("Error: last_name is required");
      return response.status(400).send({ error: "last_name is required" });
    }

    // Check if login_name already exists
    const existingUser = await User.findOne({ login_name });
    if (existingUser) {
      console.log("Error: login_name already exists");
      return response.status(400).send({ error: "login_name already exists" });
    }

    // Create new user
    const newUser = new User({
      login_name,
      password,
      first_name,
      last_name,
      location: location || "",
      description: description || "",
      occupation: occupation || "",
    });

    await newUser.save();
    console.log("User created successfully:", newUser._id);

    // Do NOT auto-login after registration
    // User must login manually

    response.status(201).json({
      _id: newUser._id,
      login_name: newUser.login_name,
      first_name: newUser.first_name,
      last_name: newUser.last_name,
      location: newUser.location,
      description: newUser.description,
      occupation: newUser.occupation,
    });
  } catch (err) {
    console.error("Error registering user:", err.message);
    response.status(400).send({ error: err.message || "Failed to register user" });
  }
});

// API: /user/list - requires authentication
router.get("/list", requireAuth, async (request, response) => {
  try {
    const users = await User.find({}).select("_id first_name last_name").lean();
    const list = users.map((u) => ({ _id: u._id, first_name: u.first_name, last_name: u.last_name }));
    response.send(list);
  } catch (err) {
    console.error("Error fetching user list", err);
    response.status(500).send({ error: "Failed to fetch user list" });
  }
});

// API: /user/:id - requires authentication
router.get("/:id", requireAuth, async (request, response) => {
  try {
    const id = request.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return response.status(400).send({ error: "Invalid user id" });
    }
    const user = await User.findById(id).select("_id first_name last_name location description occupation").lean();
    if (!user) return response.status(404).send({ error: "User not found" });
    response.send(user);
  } catch (err) {
    console.error("Error fetching user", err);
    response.status(500).send({ error: "Failed to fetch user" });
  }
});

// Deprecated generic list - keep for compatibility but not used by UI
router.get("/", async (request, response) => {
  try {
    const users = await User.find({}).lean();
    response.send(users);
  } catch (err) {
    console.error("Error fetching users", err);
    response.status(500).send({ error: "Failed to fetch users" });
  }
});

module.exports = router;