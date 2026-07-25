const express = require("express");
const router = express.Router();
const { importMenu } = require("../controllers/aiController");
const { protect } = require("../middleware/authMiddleware");

// Admin only middleware
const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access only" });
  }
  next();
};

router.post("/import-menu", protect, isAdmin, importMenu);

module.exports = router;
