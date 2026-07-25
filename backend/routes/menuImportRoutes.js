const express = require("express");
const router = express.Router();
const { uploadMenu, extractMenu, generateImages, regenerateSingleImage, confirmMenuImport } = require("../controllers/menuImportController");
const { protect } = require("../middleware/authMiddleware");
const uploadTemp = require("../middleware/uploadTemp");

// Admin only middleware
const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access only" });
  }
  next();
};

// Route for file upload
// We wrap the multer middleware to handle its errors (like fileSize limit) gracefully
router.post("/upload", protect, isAdmin, (req, res, next) => {
    uploadTemp.single("menuFile")(req, res, (err) => {
        if (err) {
            return res.status(400).json({ message: err.message });
        }
        next();
    });
}, uploadMenu);

// Route for AI extraction orchestration
router.post("/:menuImportId/extract", protect, isAdmin, extractMenu);

// Route for bulk image generation
router.post("/:menuImportId/generate-images", protect, isAdmin, generateImages);

// Route for single image regeneration
router.post("/:menuImportId/items/:itemIndex/generate-image", protect, isAdmin, regenerateSingleImage);

// Route for final import confirmation
router.post("/:menuImportId/confirm", protect, isAdmin, confirmMenuImport);

module.exports = router;
