const { processUploadedFile } = require("../services/menuImportService");
const { executeExtractionWorkflow, generateImagesForImport, generateImageForSingleItem, completeImportWorkflow } = require("../services/menuImportOrchestrator");

const uploadMenu = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded or invalid file type." });
        }

        const session = await processUploadedFile(req.file);

        res.status(200).json({
            message: "File uploaded successfully",
            session
        });
    } catch (error) {
        console.error("Error processing upload:", error);
        res.status(500).json({ message: error.message || "Server error during file processing." });
    }
};

const extractMenu = async (req, res) => {
    try {
        const { menuImportId } = req.params;
        
        if (!menuImportId) {
            return res.status(400).json({ message: "menuImportId is required." });
        }

        const parsedItems = await executeExtractionWorkflow(menuImportId);

        res.status(200).json({ 
            message: "Menu extracted successfully", 
            items: parsedItems 
        });
    } catch (error) {
        console.error("Error extracting menu via AI:", error);
        res.status(500).json({ message: error.message || "Server error during AI menu extraction." });
    }
};

const generateImages = async (req, res) => {
    try {
        const { menuImportId } = req.params;
        
        if (!menuImportId) {
            return res.status(400).json({ message: "menuImportId is required." });
        }

        const items = await generateImagesForImport(menuImportId);

        res.status(200).json({ 
            message: "Images generated successfully", 
            items 
        });
    } catch (error) {
        console.error("Error generating images:", error);
        res.status(500).json({ message: error.message || "Server error during image generation." });
    }
};

const regenerateSingleImage = async (req, res) => {
    try {
        const { menuImportId, itemIndex } = req.params;
        
        if (!menuImportId || itemIndex === undefined) {
            return res.status(400).json({ message: "menuImportId and itemIndex are required." });
        }

        const item = await generateImageForSingleItem(menuImportId, parseInt(itemIndex, 10));

        res.status(200).json({ 
            message: "Image regenerated successfully", 
            item 
        });
    } catch (error) {
        console.error("Error regenerating image:", error);
        res.status(500).json({ message: error.message || "Server error during image regeneration." });
    }
};

const confirmMenuImport = async (req, res) => {
    try {
        const { menuImportId } = req.params;
        const { items, duplicateStrategy } = req.body;

        if (!menuImportId) {
            return res.status(400).json({ message: "menuImportId is required." });
        }
        if (!items || !Array.isArray(items)) {
            return res.status(400).json({ message: "items array is required in the body." });
        }

        const summary = await completeImportWorkflow(
            menuImportId,
            items,
            duplicateStrategy || 'skip',
            req.user._id
        );

        res.status(200).json({
            message: summary.message,
            imported: summary.imported,
            updated: summary.updated,
            skipped: summary.skipped,
            failed: summary.failed,
            foodItems: summary.foodItems
        });
    } catch (error) {
        console.error("Error confirming menu import:", error);
        res.status(500).json({ message: error.message || "Server error during import confirmation." });
    }
};

module.exports = {
    uploadMenu,
    extractMenu,
    generateImages,
    regenerateSingleImage,
    confirmMenuImport
};
