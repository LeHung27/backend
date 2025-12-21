const express = require("express");
const router = express.Router();
const User = require("../db/userModel");

/**
 * POST /admin/login
 * Login a user with login_name
 * Body: { login_name: string }
 * Returns: { _id, first_name, last_name, login_name, ... } or 400 error
 */
router.post("/login", async (request, response) => {
  try {
    console.log("POST /admin/login request received");
    console.log("Body:", request.body);
    
    const { login_name, password } = request.body;

    if (!login_name) {
      console.log("Error: login_name is required");
      return response.status(400).send({ error: "login_name is required" });
    }

    // Find user by login_name
    const user = await User.findOne({ login_name });

    if (!user) {
      console.log("Error: User not found");
      return response.status(400).send({ error: "Invalid login_name or password" });
    }

    // Check password (for now, simple comparison; in production use bcrypt)
    if (user.password !== password) {
      console.log("Error: Password mismatch");
      return response.status(400).send({ error: "Invalid login_name or password" });
    }

    // Store user in session
    request.session.userId = user._id;
    request.session.user = {
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
    };

    console.log("Login successful:", user._id);
    response.json({
      _id: user._id,
      first_name: user.first_name,
      last_name: user.last_name,
      login_name: user.login_name,
      location: user.location,
      description: user.description,
      occupation: user.occupation,
    });
  } catch (error) {
    console.error("Login error:", error);
    response.status(400).send({ error: "Login failed" });
  }
});

/**
 * POST /admin/logout
 * Logout the current user
 * Body: {} (empty)
 * Returns: { success: true } or 400 error
 */
router.post("/logout", (request, response) => {
  if (!request.session.userId) {
    return response.status(400).send({ error: "No user logged in" });
  }

  request.session.destroy((err) => {
    if (err) {
      return response.status(400).send({ error: "Logout failed" });
    }
    response.json({ success: true });
  });
});

module.exports = router;
