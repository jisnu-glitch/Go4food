const validateAndMergeItems = (rawItemBatches) => {
    const mergedItems = [];
    const seenSignatures = new Set();

    for (const batch of rawItemBatches) {
        if (!batch || !batch.items || !Array.isArray(batch.items)) {
            continue;
        }

        for (const item of batch.items) {
            // Validation: Ensure core fields exist
            if (!item.name || typeof item.name !== 'string') continue;
            
            // Normalize
            const name = item.name.trim();
            const price = parseFloat(item.price);
            const category = item.category ? String(item.category).trim() : null;
            const description = item.description ? String(item.description).trim() : null;

            // Strict checking (e.g. price must be a number)
            if (isNaN(price)) continue; 

            // Basic deduplication based on name and price
            const signature = `${name.toLowerCase()}_${price}`;
            if (seenSignatures.has(signature)) {
                continue;
            }
            seenSignatures.add(signature);

            // Construct strictly the allowed schema
            mergedItems.push({
                name,
                price,
                category,
                description
            });
        }
    }

    return mergedItems;
};

module.exports = {
    validateAndMergeItems
};
