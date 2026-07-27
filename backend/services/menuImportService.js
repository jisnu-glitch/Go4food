const crypto = require("crypto");
const path = require("path");
const MenuImport = require("../models/MenuImport");

// In a real scenario with VS Build tools on Windows and Node 22, we would use pdf-img-convert.
// Due to canvas failing to install natively on this setup, we mock the PDF conversion for now.
const convertPdfToImages = async (pdfPath) => {
    console.warn(`[WARNING] PDF to Image conversion is mocked for ${pdfPath}. Returning original PDF as 'page'.`);
    // Mocking the conversion by returning the original PDF as a single "page"
    // In production, this would use pdf-img-convert and return an array of generated image paths
    return [path.basename(pdfPath)];
};

const processUploadedFile = async (file) => {
    const sessionId = crypto.randomUUID();
    let pages = [];

    // Basic corrupted file check based on size
    if (file.size === 0) {
        throw new Error("File is corrupted or empty.");
    }

    if (file.mimetype === "application/pdf") {
        // Convert PDF to images
        pages = await convertPdfToImages(file.path);
    } else {
        // It's an image, just use it directly
        pages.push(file.filename);
    }

    // Construct the session object
    const sessionData = {
        sessionId,
        originalName: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        pages: pages.map(page => `/temp_uploads/${page}`) // URLs for frontend preview
    };

    // Save session to database
    const session = await MenuImport.create(sessionData);

    // Note: We are retaining sessions for debugging purposes as requested.
    console.log("MenuImport saved to database:", session);

    return session;
};

const getMenuImportById = async (id) => {
    return await MenuImport.findById(id);
};

const updateMenuImportStatus = async (id, status, parsedItems = []) => {
    return await MenuImport.findByIdAndUpdate(
        id, 
        { status, parsedItems }, 
        { returnDocument: 'after' }
    );
};

module.exports = {
    processUploadedFile,
    getMenuImportById,
    updateMenuImportStatus
};
