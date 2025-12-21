const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();

// Middleware to check if user is authenticated
const requireAuth = (request, response, next) => {
  if (!request.session || !request.session.userId) {
    return response.status(401).send({ error: "Unauthorized" });
  }
  next();
};

/**
 * POST /commentsOfPhoto/:photo_id
 * Add a comment to a photo
 * Body: { comment: string }
 */
router.post("/photo/:photo_id", requireAuth, async (req, res) => {
  try {
    const { photo_id } = req.params;
    const { comment } = req.body;
    const user_id = req.session.userId;

    console.log("POST /commentsOfPhoto/:photo_id", photo_id);
    console.log("Body:", req.body);
    console.log("User ID:", user_id);

    // Validate comment is not empty
    if (!comment || !comment.trim()) {
      return res.status(400).send({ error: "Comment cannot be empty" });
    }

    // Validate photo_id
    if (!mongoose.Types.ObjectId.isValid(photo_id)) {
      return res.status(400).send({ error: "Invalid photo_id" });
    }

    // Find the photo
    const photo = await Photo.findById(photo_id);
    if (!photo) {
      return res.status(404).send({ error: "Photo not found" });
    }

    // Create new comment
    const newComment = {
      comment: comment.trim(),
      user_id,
      date_time: new Date(),
    };

    // Add comment to photo
    photo.comments.push(newComment);
    await photo.save();

    console.log("Comment added successfully");

    // Fetch user info for response
    const user = await User.findById(user_id).select("_id first_name last_name").lean();

    // Return comment with user info
    res.status(201).json({
      _id: photo.comments[photo.comments.length - 1]._id,
      comment: newComment.comment,
      user_id,
      date_time: newComment.date_time,
      user: {
        _id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
      },
    });
  } catch (err) {
    console.error("Error adding comment:", err);
    res.status(400).send({ error: err.message || "Failed to add comment" });
  }
});

// Get comments for a photo (requires auth)
router.get("/photo/:photo_id", requireAuth, async (req, res) => {
  try {
    const { photo_id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(photo_id)) {
      return res.status(400).send({ error: "Invalid photo_id" });
    }

    const photo = await Photo.findById(photo_id);
    if (!photo) {
      return res.status(404).send({ error: "Photo not found" });
    }

    res.send(photo.comments || []);
  } catch (err) {
    console.error("Error getting comments:", err);
    res.status(400).send({ error: "Failed to get comments" });
  }
});

module.exports = router;
