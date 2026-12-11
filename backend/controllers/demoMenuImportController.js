const {
    processDemoUpload,
    executeDemoExtraction,
    generateDemoImageForItem,
    deleteDemoSession
} = require('../services/demoMenuImportService');

const handleError = (res, error, fallbackMessage) => {
    const statusCode = error.statusCode || 500;
    if (statusCode >= 500) {
        console.error(fallbackMessage, error);
        return res.status(statusCode).json({ message: fallbackMessage });
    }
    return res.status(statusCode).json({ message: error.message });
};

const uploadDemoMenu = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded or invalid file type.' });
        }

        const session = await processDemoUpload(req.file);

        res.status(201).json({
            message: 'Demo file uploaded successfully',
            session
        });
    } catch (error) {
        return handleError(res, error, 'Could not process the uploaded demo file.');
    }
};

const extractDemoMenu = async (req, res) => {
    try {
        const { menuImportId } = req.params;
        const result = await executeDemoExtraction(menuImportId);

        res.status(200).json({
            message: 'Menu extracted successfully',
            items: result.items,
            truncated: result.truncated
        });
    } catch (error) {
        return handleError(res, error, 'Could not extract this demo menu. Please try another file.');
    }
};

const generateDemoImage = async (req, res) => {
    try {
        const { menuImportId, itemIndex } = req.params;
        const item = await generateDemoImageForItem(menuImportId, itemIndex);

        res.status(200).json({
            message: 'Demo image generated successfully',
            item
        });
    } catch (error) {
        return handleError(res, error, 'Could not generate an image for this item. Please try again.');
    }
};

const deleteDemoMenu = async (req, res) => {
    try {
        await deleteDemoSession(req.params.menuImportId);
        res.status(200).json({ message: 'Demo session deleted' });
    } catch (error) {
        return handleError(res, error, 'Could not clean up the demo session.');
    }
};

module.exports = {
    uploadDemoMenu,
    extractDemoMenu,
    generateDemoImage,
    deleteDemoMenu
};
