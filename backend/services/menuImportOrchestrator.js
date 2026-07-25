const mongoose = require("mongoose");
const FoodItem = require("../models/FoodItem");
const { getMenuImportById, updateMenuImportStatus } = require("./menuImportService");
const { extractMenuFromImages } = require("./visionService");
const { validateAndMergeItems } = require("./menuExtractionService");
const { generateAndUploadFoodImage } = require("./imageGenerationService");

const executeExtractionWorkflow = async (menuImportId) => {
    try {
        // 1. Load the MenuImport
        const menuImport = await getMenuImportById(menuImportId);
        if (!menuImport) {
            throw new Error(`MenuImport not found for ID: ${menuImportId}`);
        }

        // 2. Validate status is UPLOADED or FAILED (allow retry)
        if (menuImport.status !== 'UPLOADED' && menuImport.status !== 'FAILED') {
            throw new Error(`Cannot extract. Current status is ${menuImport.status}, expected UPLOADED.`);
        }

        // Update status to PROCESSING
        await updateMenuImportStatus(menuImportId, 'PROCESSING');

        // 3. Process uploaded page images using VisionService (Hybrid Approach)
        const batchSize = parseInt(process.env.MENU_IMPORT_BATCH_SIZE || '5', 10);
        const concurrencyLimit = parseInt(process.env.MENU_IMPORT_CONCURRENCY || '2', 10);
        
        const rawBatches = [];
        
        // Chunk the pages into batches
        const pages = menuImport.pages;
        const pageChunks = [];
        for (let i = 0; i < pages.length; i += batchSize) {
            pageChunks.push(pages.slice(i, i + batchSize));
        }

        // Process chunks with concurrency limit
        for (let i = 0; i < pageChunks.length; i += concurrencyLimit) {
            const currentConcurrencyChunk = pageChunks.slice(i, i + concurrencyLimit);
            const promises = currentConcurrencyChunk.map(chunk => extractMenuFromImages(chunk));
            
            const results = await Promise.all(promises);
            rawBatches.push(...results);
        }

        // 4. Merge and validate the extracted items
        const mergedItems = validateAndMergeItems(rawBatches);

        // 5. Save the extracted menu back to MenuImport
        // 6. Update the status to EXTRACTED
        const updatedMenuImport = await updateMenuImportStatus(menuImportId, 'EXTRACTED', mergedItems);

        // 7. Return the extracted menu
        return updatedMenuImport.parsedItems;

    } catch (error) {
        console.error("Extraction workflow failed:", error);
        // If it fails, set status to FAILED
        await updateMenuImportStatus(menuImportId, 'FAILED');
        throw error;
    }
};

const generateImagesForImport = async (menuImportId) => {
    try {
        const menuImport = await getMenuImportById(menuImportId);
        if (!menuImport) throw new Error(`MenuImport not found`);

        if (menuImport.status !== 'EXTRACTED' && menuImport.status !== 'REVIEW_READY' && menuImport.status !== 'GENERATING_IMAGES') {
            throw new Error(`Cannot generate images. Status must be EXTRACTED or REVIEW_READY.`);
        }

        await updateMenuImportStatus(menuImportId, 'GENERATING_IMAGES', menuImport.parsedItems);

        const concurrencyLimit = parseInt(process.env.IMAGE_GENERATION_CONCURRENCY || '3', 10);
        let items = menuImport.parsedItems;
        
        // Helper to normalize strings for caching
        const normalize = (str) => (str || '').toLowerCase().trim();

        // Cache for reusing images for duplicate items (e.g. same name & category)
        const imageCache = new Map();
        items.forEach(item => {
            if (item.imageStatus === 'SUCCESS') {
                const key = `${normalize(item.name)}_${normalize(item.category)}`;
                if (!imageCache.has(key)) {
                    imageCache.set(key, {
                        image: item.image,
                        imagePrompt: item.imagePrompt,
                        imageProvider: item.imageProvider,
                        generatedAt: item.generatedAt,
                        imageStatus: 'SUCCESS'
                    });
                }
            }
        });

        // Process items that are not SUCCESS (meaning PENDING or FAILED)
        const indicesToGenerate = items
            .map((item, index) => ({ item, index }))
            .filter(({ item }) => item.imageStatus !== 'SUCCESS')
            .map(({ index }) => index);

        for (let i = 0; i < indicesToGenerate.length; i += concurrencyLimit) {
            const chunkIndices = indicesToGenerate.slice(i, i + concurrencyLimit);
            
            const promises = chunkIndices.map(async (idx) => {
                const item = items[idx];
                const cacheKey = `${normalize(item.name)}_${normalize(item.category)}`;
                
                try {
                    // Reuse cached image if available
                    if (imageCache.has(cacheKey)) {
                        const cached = imageCache.get(cacheKey);
                        items[idx].image = cached.image;
                        items[idx].imagePrompt = cached.imagePrompt;
                        items[idx].imageProvider = cached.imageProvider;
                        items[idx].generatedAt = cached.generatedAt;
                        items[idx].imageStatus = 'SUCCESS';
                        return;
                    }

                    let success = false;
                    let lastError = null;
                    let result = null;

                    // Retry up to 3 times
                    for (let attempt = 1; attempt <= 3; attempt++) {
                        try {
                            result = await generateAndUploadFoodImage(item.name, item.category, item.description, item.cuisine, item.tags);
                            success = true;
                            break;
                        } catch (err) {
                            lastError = err;
                            console.warn(`[Attempt ${attempt}/3] Failed to generate image for ${item.name}: ${err.message}`);
                        }
                    }

                    if (success && result) {
                        items[idx].image = result.url;
                        items[idx].imagePrompt = result.prompt;
                        items[idx].imageProvider = result.provider;
                        items[idx].generatedAt = result.generatedAt;
                        items[idx].imageStatus = 'SUCCESS';

                        // Add to cache to prevent duplicates in subsequent processing
                        imageCache.set(cacheKey, {
                            image: result.url,
                            imagePrompt: result.prompt,
                            imageProvider: result.provider,
                            generatedAt: result.generatedAt,
                            imageStatus: 'SUCCESS'
                        });
                    } else {
                        throw lastError || new Error("Unknown error during generation");
                    }
                } catch (err) {
                    console.error(`Failed to generate image for item ${item.name} after 3 attempts:`, err);
                    items[idx].image = "https://placehold.co/500x500?text=Image+Failed"; // Assign a placeholder
                    items[idx].imageStatus = 'FAILED';
                }
            });

            await Promise.all(promises);
            // Save progress
            await updateMenuImportStatus(menuImportId, 'GENERATING_IMAGES', items);
        }

        const finalSession = await updateMenuImportStatus(menuImportId, 'REVIEW_READY', items);
        return finalSession.parsedItems;
    } catch (error) {
        console.error("Bulk image generation failed:", error);
        throw error;
    }
};

const generateImageForSingleItem = async (menuImportId, itemIndex) => {
    try {
        const menuImport = await getMenuImportById(menuImportId);
        if (!menuImport) throw new Error(`MenuImport not found`);

        const allowedStatuses = ['EXTRACTED', 'GENERATING_IMAGES', 'REVIEW_READY'];
        if (!allowedStatuses.includes(menuImport.status)) {
            throw new Error(`Cannot generate image unless status is EXTRACTED, GENERATING_IMAGES, or REVIEW_READY.`);
        }

        let items = menuImport.parsedItems;
        const item = items[itemIndex];
        if (!item) throw new Error(`Item not found at index ${itemIndex}`);

        let success = false;
        let lastError = null;
        let result = null;

        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                result = await generateAndUploadFoodImage(item.name, item.category, item.description, item.cuisine, item.tags);
                success = true;
                break;
            } catch (err) {
                lastError = err;
                console.warn(`[Attempt ${attempt}/3] Single regen failed for ${item.name}: ${err.message}`);
            }
        }

        if (success && result) {
            items[itemIndex].image = result.url;
            items[itemIndex].imagePrompt = result.prompt;
            items[itemIndex].imageProvider = result.provider;
            items[itemIndex].generatedAt = result.generatedAt;
            items[itemIndex].imageStatus = 'SUCCESS';
        } else {
            console.error(`Failed to regenerate image for item ${item.name} after 3 attempts:`, lastError);
            items[itemIndex].image = "https://placehold.co/500x500?text=Image+Failed"; // Assign a placeholder
            items[itemIndex].imageStatus = 'FAILED';
        }

        const updatedSession = await updateMenuImportStatus(menuImportId, 'REVIEW_READY', items);
        return updatedSession.parsedItems[itemIndex];
    } catch (error) {
        console.error(`Single image regeneration failed for index ${itemIndex}:`, error);
        throw error;
    }
};

const completeImportWorkflow = async (menuImportId, finalItems, duplicateStrategy, userId) => {
    // 1. Fetch import session
    const menuImport = await getMenuImportById(menuImportId);
    if (!menuImport) throw new Error("MenuImport not found");

    const allowedSourceStatuses = ['REVIEW_READY', 'IMPORTING', 'FAILED'];
    if (!allowedSourceStatuses.includes(menuImport.status)) {
        throw new Error(`Cannot confirm import unless status is REVIEW_READY. Current status: ${menuImport.status}`);
    }

    // 2. Set status to IMPORTING
    await updateMenuImportStatus(menuImportId, 'IMPORTING', menuImport.parsedItems);

    let importedCount = 0;
    let updatedCount = 0;
    let skippedCount = 0;
    let failedCount = 0;
    const foodItemsCreated = [];

    // Helper to normalize food name (lowercase, trim, strip special chars)
    const normalizeFoodName = (name) => {
        return (name || '').toLowerCase().trim().replace(/[^a-z0-9]/g, '');
    };

    // Helper to validate Cloudinary URL
    const isValidCloudinaryUrl = (url) => {
        return typeof url === 'string' && url.startsWith('https://res.cloudinary.com/');
    };

    // Step A: Parse and Validate each row individually
    const validItemsToProcess = [];
    const itemsWithFailureMark = [];

    for (const rawItem of finalItems) {
        const name = (rawItem.name || '').trim();
        const price = parseFloat(rawItem.price);
        const category = (rawItem.category || '').trim();
        const description = (rawItem.description || '').trim();
        let image = rawItem.image;
        let imageStatus = rawItem.imageStatus;

        // Validation checks
        if (!name || isNaN(price) || price <= 0 || !category || !description) {
            failedCount++;
            itemsWithFailureMark.push({
                ...rawItem,
                image: null,
                imageStatus: 'FAILED'
            });
            continue;
        }

        // Image validation: Must be Cloudinary, otherwise set to null
        if (!isValidCloudinaryUrl(image)) {
            image = null;
            imageStatus = 'FAILED';
        }

        const validatedItem = {
            name,
            price,
            category,
            description,
            image,
            imageStatus
        };

        validItemsToProcess.push(validatedItem);
        
        // Track the updated schema items to store back in the import session document
        itemsWithFailureMark.push({
            ...rawItem,
            image,
            imageStatus
        });
    }

    // Step B: Start MongoDB Transaction Session for database insertions/updates
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // Fetch all existing FoodItems to compare normalized names inside the transaction
        const existingFoodItems = await FoodItem.find({}, null, { session });
        const existingNormalizedMap = new Map();
        existingFoodItems.forEach(item => {
            existingNormalizedMap.set(normalizeFoodName(item.name), item);
        });

        // We will process operations inside the transaction
        for (const item of validItemsToProcess) {
            const normName = normalizeFoodName(item.name);
            
            // Build item document with audit metadata
            const itemData = {
                name: item.name,
                price: item.price,
                category: item.category,
                description: item.description,
                image: item.image,
                availability: "In stock",
                importedBy: userId,
                importedAt: new Date(),
                menuImportId: menuImportId,
                imageGenerationStatus: item.imageStatus
            };

            if (existingNormalizedMap.has(normName)) {
                const existingDoc = existingNormalizedMap.get(normName);
                if (duplicateStrategy === 'update') {
                    // Update existing
                    const updatedDoc = await FoodItem.findByIdAndUpdate(
                        existingDoc._id,
                        itemData,
                        { new: true, session }
                    );
                    foodItemsCreated.push(updatedDoc);
                    updatedCount++;
                } else {
                    // Skip
                    skippedCount++;
                }
            } else {
                // Insert new
                const createdDoc = await FoodItem.create([itemData], { session });
                foodItemsCreated.push(createdDoc[0]);
                importedCount++;
            }
        }

        // Commit transaction
        await session.commitTransaction();
        session.endSession();

        // Update status to COMPLETED
        await updateMenuImportStatus(menuImportId, 'COMPLETED', itemsWithFailureMark);

        return {
            message: `Import completed. ${importedCount} imported, ${updatedCount} updated, ${skippedCount} skipped, ${failedCount} failed.`,
            imported: importedCount,
            updated: updatedCount,
            skipped: skippedCount,
            failed: failedCount,
            foodItems: foodItemsCreated
        };

    } catch (transactionError) {
        // Rollback transaction on system/DB errors
        console.error("System error during database import transaction, rolling back:", transactionError);
        await session.abortTransaction();
        session.endSession();

        // Update session status to FAILED
        await updateMenuImportStatus(menuImportId, 'FAILED', menuImport.parsedItems);
        throw new Error(`Database transaction failed: ${transactionError.message}`);
    }
};

module.exports = {
    executeExtractionWorkflow,
    generateImagesForImport,
    generateImageForSingleItem,
    completeImportWorkflow
};
