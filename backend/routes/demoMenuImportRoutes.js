const express = require('express');
const router = express.Router();

const {
    uploadDemoMenu,
    extractDemoMenu,
    generateDemoImage,
    deleteDemoMenu
} = require('../controllers/demoMenuImportController');
const uploadTemp = require('../middleware/uploadTemp');
const demoRateLimit = require('../middleware/demoRateLimit');

// Public demo upload (no auth). Multer errors are returned as clean JSON.
router.post(
    '/upload',
    demoRateLimit('upload'),
    (req, res, next) => {
        uploadTemp.single('menuFile')(req, res, (err) => {
            if (err) {
                return res.status(400).json({ message: err.message });
            }
            next();
        });
    },
    uploadDemoMenu
);

// Public demo extraction (no auth, only touches DemoMenuImport documents).
router.post('/:menuImportId/extract', demoRateLimit('extract'), extractDemoMenu);

// Public demo image generation for a single extracted item (no auth).
router.post(
    '/:menuImportId/items/:itemIndex/generate-image',
    demoRateLimit('image'),
    generateDemoImage
);

// Cleanup when the visitor starts over. Only deletes demo sessions/files.
router.delete('/:menuImportId', demoRateLimit('delete'), deleteDemoMenu);

module.exports = router;
