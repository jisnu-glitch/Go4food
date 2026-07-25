const cloudinary = require('../config/cloudinary');
const { Readable } = require('stream');

// Adapter interface/base
class ImageGenerationAdapter {
    async generate(prompt) {
        throw new Error("generate() must be implemented");
    }
}

// Pollinations AI Image Generation Adapter (Free, no API key required)
class PollinationsImageGenerationAdapter extends ImageGenerationAdapter {
    constructor() {
        super();
        this.name = 'PollinationsAI';
    }

    async generate(prompt) {
        console.log(`[PollinationsImageGenerationAdapter] Generating image with prompt: "${prompt}"`);
        const encodedPrompt = encodeURIComponent(prompt);
        // Append a random parameter to defeat Cloudinary caching/deduplication
        const uniqueId = `${Date.now()}_${Math.random().toString(36).substring(7)}`;
        return `https://image.pollinations.ai/prompt/${encodedPrompt}?nologo=true&unique=${uniqueId}`;
    }
}

// Factory to get the configured adapter
const getAdapter = () => {
    return new PollinationsImageGenerationAdapter();
};

const buildImagePrompt = (foodName, category, description, cuisine, tags) => {
    let prompt = `Professional food photography of ${foodName || 'a delicious dish'}.`;
    if (category) prompt += ` Category: ${category}.`;
    if (description) prompt += ` Description: ${description}.`;
    if (cuisine) prompt += ` Cuisine: ${cuisine}.`;
    if (tags) prompt += ` Tags: ${tags}.`;
    prompt += ` Beautifully plated, restaurant-quality presentation, natural lighting, shallow depth of field, ultra realistic, highly detailed, appetizing, vibrant colors, premium food photography, isolated dish, clean background, no text, no watermark, no logo, 4K quality.`;
    return prompt;
};

/**
 * Uploads an image URL or Buffer to Cloudinary.
 * Hides implementation details for stream vs URL upload.
 */
const uploadToCloudinary = async (imageSource) => {
    return new Promise((resolve, reject) => {
        const uploadOptions = {
            folder: 'go4food_ai_imports',
            resource_type: 'image'
        };

        const uploadCallback = (error, result) => {
            if (error) {
                console.error("Cloudinary Upload Error:", error);
                return reject(new Error("Failed to upload image to Cloudinary"));
            }
            console.log("[Cloudinary] Upload Response:", JSON.stringify(result));
            console.log("[Cloudinary] Final Cloudinary URL:", result.secure_url);
            resolve(result.secure_url);
        };

        if (Buffer.isBuffer(imageSource)) {
            const stream = cloudinary.uploader.upload_stream(uploadOptions, uploadCallback);
            Readable.from(imageSource).pipe(stream);
        } else if (typeof imageSource === 'string') {
            cloudinary.uploader.upload(imageSource, uploadOptions, uploadCallback);
        } else {
            reject(new Error("Unsupported image source type"));
        }
    });
};

const generateAndUploadFoodImage = async (name, category, description) => {
    const adapter = getAdapter();
    
    const prompt = buildImagePrompt(name, category, description);
    
    // 1. Generate Image (returns an image URL or Buffer depending on the provider)
    const imageSource = await adapter.generate(prompt);
    
    // 2. Upload to Cloudinary
    const cloudinaryUrl = await uploadToCloudinary(imageSource);
    
    return {
        url: cloudinaryUrl,
        prompt: prompt,
        provider: adapter.name || 'Unknown',
        generatedAt: new Date()
    };
};

module.exports = {
    generateAndUploadFoodImage
};
