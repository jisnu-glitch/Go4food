const mongoose = require('mongoose');

// Demo imports live in their own collection so nothing a visitor does can
// touch the live menu / admin MenuImport data.
const demoParsedItemSchema = new mongoose.Schema(
    {
        name: { type: String },
        price: { type: Number },
        category: { type: String },
        description: { type: String },
        image: { type: String, default: null },
        imagePrompt: { type: String, default: null },
        imageProvider: { type: String, default: null },
        generatedAt: { type: Date, default: null },
        imageStatus: {
            type: String,
            enum: ['PENDING', 'SUCCESS', 'FAILED'],
            default: 'PENDING'
        }
    },
    { _id: false }
);

const demoMenuImportSchema = new mongoose.Schema(
    {
        sessionId: {
            type: String,
            required: true,
            unique: true
        },
        originalName: {
            type: String,
            required: true
        },
        mimetype: {
            type: String,
            required: true
        },
        size: {
            type: Number,
            required: true
        },
        pages: [{
            type: String // URLs/paths to the temporary uploaded file(s)
        }],
        status: {
            type: String,
            enum: ['UPLOADED', 'PROCESSING', 'EXTRACTED', 'GENERATING_IMAGES', 'REVIEW_READY', 'FAILED'],
            default: 'UPLOADED'
        },
        parsedItems: [demoParsedItemSchema],

        // TTL: demo sessions are disposable. Mongo removes them automatically.
        expiresAt: {
            type: Date,
            default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
            index: { expires: 0 }
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('DemoMenuImport', demoMenuImportSchema);
