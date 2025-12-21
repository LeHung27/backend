const express = require("express");
const app = express();
const cors = require("cors");
const path = require("path");
const session = require("express-session");
const dbConnect = require("./db/dbConnect");
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");
const CommentRouter = require("./routes/CommentRouter");
const AdminRouter = require("./routes/AdminRouter");

dbConnect();

// CORS configuration (must be before session)
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type"],
}));

// Body parser middleware
app.use(express.json());

// Session configuration
app.use(session({
  secret: "photo-sharing-secret",
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false,
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000,
    sameSite: "lax"
  }
}));

// Serve static files from the images directory
app.use("/images", express.static(path.join(__dirname, "images")));

// Admin routes (login/logout - no auth required)
app.use("/admin", AdminRouter);

// API routes
app.use("/api/user", UserRouter);
app.use("/api/photos", PhotoRouter);
app.use("/api/photo", PhotoRouter);
app.use("/api/comments", CommentRouter);

// Additional mounts to match lab API specification (no /api prefix)
app.use("/user", UserRouter);
app.use("/photosOfUser", PhotoRouter);
app.use("/commentsOfPhoto", CommentRouter);

app.get("/", (request, response) => {
  response.send({ message: "Hello from photo-sharing app API!" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`server listening on port ${PORT}`);
});
