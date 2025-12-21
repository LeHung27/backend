const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();

// Ensure images directory exists
const imagesDir = path.join(__dirname, "../images");
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, imagesDir);
  },
  filename: (req, file, cb) => {
    // Use the fileName from request body or original filename
    const baseName = req.body.fileName || path.parse(file.originalname).name;
    const ext = path.extname(file.originalname);
    cb(null, baseName + ext);
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    // Accept image files only
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

// Middleware to check if user is authenticated
const requireAuth = (request, response, next) => {
  if (!request.session || !request.session.userId) {
    return response.status(401).send({ error: "Unauthorized" });
  }
  next();
};

// Create a new photo (requires auth)
router.post("/", requireAuth, async (request, response) => {
  try {
    const { file_name, user_id, date_time } = request.body;
    if (!file_name || !user_id) {
      return response.status(400).send({ error: "file_name and user_id are required" });
    }
    const photo = new Photo({ file_name, user_id, date_time });
    await photo.save();
    response.status(201).send(photo);
  } catch (err) {
    console.error("Error creating photo", err);
    response.status(500).send({ error: "Failed to create photo" });
  }
});

// Upload new photo with file (requires auth)
router.post("/new", requireAuth, upload.single("file"), async (request, response) => {
  try {
    if (!request.file) {
      return response.status(400).send({ error: "No file provided" });
    }

    const file_name = request.file.filename;
    const user_id = request.session.userId;

    // Create photo record in database
    const photo = new Photo({
      file_name: file_name,
      user_id: user_id,
      date_time: new Date(),
      comments: [],
    });

    await photo.save();

    console.log(`Photo uploaded: ${file_name} by user ${user_id}`);
    response.status(201).send(photo);
  } catch (err) {
    console.error("Error uploading photo", err);
    // Clean up file if database save failed
    if (request.file) {
      fs.unlink(request.file.path, (unlinkErr) => {
        if (unlinkErr) console.error("Error deleting file:", unlinkErr);
      });
    }
    response.status(500).send({ error: "Failed to upload photo" });
  }
});

// Get photos, optionally filter by user_id (requires auth)
router.get("/", requireAuth, async (request, response) => {
  try {
    const user_id = request.query.user_id;
    const query = user_id ? { user_id } : {};
    const photos = await Photo.find(query).lean();
    response.send(photos);
  } catch (err) {
    console.error("Error fetching photos", err);
    response.status(500).send({ error: "Failed to fetch photos" });
  }
});

// API: /photosOfUser/:id - return photos of a user with comments augmented with minimal user info (requires auth)
router.get("/:id", requireAuth, async (request, response) => {
  try {
    const id = request.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return response.status(400).send({ error: "Invalid user id" });
    }
    const photos = await Photo.find({ user_id: id }).lean();
    // Collect unique commenter IDs
    const commenterIds = new Set();
    photos.forEach((p) => {
      if (p.comments) {
        p.comments.forEach((c) => {
          if (c.user_id) commenterIds.add(String(c.user_id));
        });
      }
    });
    const userMap = {};
    if (commenterIds.size > 0) {
      const users = await User.find({ _id: { $in: Array.from(commenterIds) } }).select("_id first_name last_name").lean();
      users.forEach((u) => {
        userMap[String(u._id)] = { _id: u._id, first_name: u.first_name, last_name: u.last_name };
      });
    }
    // Build response photos with augmented comments
    const result = photos.map((p) => ({
      _id: p._id,
      user_id: p.user_id,
      file_name: p.file_name,
      date_time: p.date_time,
      comments: (p.comments || []).map((c) => ({
        _id: c._id,
        comment: c.comment,
        date_time: c.date_time,
        user: userMap[String(c.user_id)] || { _id: c.user_id },
      })),
    }));
    response.send(result);
  } catch (err) {
    console.error("Error fetching photos of user", err);
    response.status(500).send({ error: "Failed to fetch photos of user" });
  }
});

module.exports = router;
