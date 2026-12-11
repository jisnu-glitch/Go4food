const crypto = require('crypto');
const fs = require('fs').promises;
const path = require('path');
const mongoose = require('mongoose');

const DemoMenuImport = require('../models/DemoMenuImport');
const { extractMenuFromImages, extractMenuFromPdf } = require('./visionService');
const { validateAndMergeItems } = require('./menuExtractionService');

const getTempDir = () => {
    return process.env.VERCEL ? "/tmp" : path.join(__dirname, "..", "temp_uploads");
};

const getMaxPages = () => parseInt(process.env.DEMO_MAX_PAGES || '5', 10);
const getMaxItems = () => parseInt(process.env.DEMO_MAX_ITEMS || '100', 10);

const createHttpError = (statusCode, message) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const updateDemoStatus = async (id, status, parsedItems) => {
    const update = { status };
    if (Array.isArray(parsedItems)) {
        update.parsedItems = parsedItems;
    }

    return DemoMenuImport.findByIdAndUpdate(id, update, { new: true });
};

const processDemoUpload = async (file) => {
    if (!file) {
        throw createHttpError(400, 'No file uploaded.');
    }

    if (file.size === 0) {
        throw createHttpError(400, 'File is corrupted or empty.');
    }

    const sessionId = crypto.randomUUID();

    const session = await DemoMenuImport.create({
        sessionId,
        originalName: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        // Keep the same /temp_uploads URL format as the admin flow so the
        // existing preview component can render the file.
        pages: [`/temp_uploads/${file.filename}`]
    });

    return session;
};

const executeDemoExtraction = async (menuImportId) => {
    if (!mongoose.Types.ObjectId.isValid(menuImportId)) {
        throw createHttpError(400, 'Invalid demo session id.');
    }

    const menuImport = await DemoMenuImport.findById(menuImportId);

    if (!menuImport) {
        throw createHttpError(404, 'Demo session not found or expired.');
    }

    if (menuImport.status !== 'UPLOADED' && menuImport.status !== 'FAILED') {
        throw createHttpError(409, `Cannot extract. Current status is ${menuImport.status}.`);
    }

    if (!menuImport.pages || menuImport.pages.length === 0) {
        throw createHttpError(400, 'This demo session has no uploaded file.');
    }

    await updateDemoStatus(menuImportId, 'PROCESSING');

    try {
        const rawBatches = [];

        if (menuImport.mimetype === 'application/pdf') {
            const pdfFilename = path.basename(menuImport.pages[0]);
            const pdfPath = path.join(getTempDir(), pdfFilename);
            const result = await extractMenuFromPdf(pdfPath, menuImport.originalName);
            rawBatches.push(result);
        } else {
            const pages = menuImport.pages.slice(0, getMaxPages());

            const batchSize = parseInt(process.env.MENU_IMPORT_BATCH_SIZE || '5', 10);
            const concurrencyLimit = parseInt(process.env.MENU_IMPORT_CONCURRENCY || '2', 10);

            const pageChunks = [];
            for (let i = 0; i < pages.length; i += batchSize) {
                pageChunks.push(pages.slice(i, i + batchSize));
            }

            for (let i = 0; i < pageChunks.length; i += concurrencyLimit) {
                const currentChunk = pageChunks.slice(i, i + concurrencyLimit);
                const results = await Promise.all(currentChunk.map(chunk => extractMenuFromImages(chunk)));
                rawBatches.push(...results);
            }
        }

        const mergedItems = validateAndMergeItems(rawBatches);
        const maxItems = getMaxItems();
        const limitedItems = mergedItems.slice(0, maxItems);

        const updatedSession = await updateDemoStatus(menuImportId, 'EXTRACTED', limitedItems);

        return {
            items: updatedSession.parsedItems,
            truncated: mergedItems.length > limitedItems.length
        };
    } catch (error) {
        console.error('Demo extraction failed:', error);
        await updateDemoStatus(menuImportId, 'FAILED');
        throw error;
    }
};

const deleteDemoSession = async (menuImportId) => {
    if (!mongoose.Types.ObjectId.isValid(menuImportId)) {
        throw createHttpError(400, 'Invalid demo session id.');
    }

    const session = await DemoMenuImport.findById(menuImportId);

    if (!session) {
        // Already gone (e.g. TTL expiry) — deleting is idempotent.
        return;
    }

    // Best-effort removal of the temporary upload(s). Never trust the stored
    // path: only basenames inside the configured temp directory are removed.
    await Promise.all(
        (session.pages || []).map(async (page) => {
            try {
                const tempPath = path.join(getTempDir(), path.basename(page));
                await fs.unlink(tempPath);
            } catch (error) {
                if (error.code !== 'ENOENT') {
                    console.warn('Could not remove demo temp file:', error.message);
                }
            }
        })
    );

    await session.deleteOne();
};

module.exports = {
    processDemoUpload,
    executeDemoExtraction,
    deleteDemoSession
};
