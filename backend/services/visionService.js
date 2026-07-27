const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');

const extractMenuFromImages = async (imagePaths) => {
    const apiKey = process.env.OPENROUTER_API_KEY;
    const model = process.env.OPENROUTER_VISION_MODEL || 'openai/gpt-4o-mini';

    if (!apiKey) {
        throw new Error('OPENROUTER_API_KEY is not configured');
    }

    const messages = [
        {
            role: "system",
            content: `You are an AI assistant specialized in extracting restaurant menu items from images. 
Extract ONLY the following fields for each menu item: name, price (as a number), category, description.
Return strict JSON in the following format: 
{
    "items": [
        {
            "name": "string",
            "price": number,
            "category": "string",
            "description": "string"
        }
    ]
}
If name, price, or category is not visible, do not include the item.
For the description field: extract it if it is explicitly present in the image text. If the description is NOT explicitly present, generate a brief, appealing 1-sentence description for the dish based on its name and category (do not leave description null or empty).
Do not extract or infer availability, image, vegetarian/non-vegetarian, ingredients, calories, or spicy level.
Respond ONLY with valid JSON. Do not include markdown code blocks or explanations.`
        }
    ];

    const content = [];

    const getTempDir = () => {
        return process.env.VERCEL ? "/tmp" : path.join(__dirname, "..", "temp_uploads");
    };

    // Convert images to base64 and append to content
    for (const imgPath of imagePaths) {
        try {
            // imgPath is usually '/temp_uploads/filename.jpg'
            const filename = path.basename(imgPath);
            const fullPath = path.join(getTempDir(), filename);
            
            const imageBuffer = await fs.readFile(fullPath);
            const base64Image = imageBuffer.toString('base64');
            // get extension for mime type
            const ext = path.extname(fullPath).toLowerCase().replace('.', '');
            const mimeType = ext === 'jpg' ? 'jpeg' : ext;

            content.push({
                type: "image_url",
                image_url: {
                    url: `data:image/${mimeType};base64,${base64Image}`
                }
            });
        } catch (error) {
            console.error(`Failed to read image at ${imgPath}:`, error);
            throw new Error(`Could not process image: ${imgPath}`);
        }
    }

    messages.push({
        role: "user",
        content: content
    });

    try {
        const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
            model: model,
            messages: messages,
            response_format: { type: "json_object" }
        }, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': 'http://localhost:5000',
                'X-Title': 'Go4food Menu Import'
            }
        });

        const resultContent = response.data.choices[0].message.content;
        
        // Sometimes LLMs return markdown wrapper even with json_object enabled
        const cleanedContent = resultContent.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(cleanedContent);
    } catch (error) {
        console.error("OpenRouter API error:", error.response?.data || error.message);
        throw new Error("Failed to extract menu from images using Vision API");
    }
};

module.exports = {
    extractMenuFromImages
};
