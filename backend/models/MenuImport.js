const mongoose = require('mongoose');

const menuImportSchema = new mongoose.Schema({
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
        type: String // URLs or paths to the temporary image files
    }],
    status: {
        type: String,
        enum: ['UPLOADED', 'PROCESSING', 'EXTRACTED', 'GENERATING_IMAGES', 'REVIEW_READY', 'FAILED'],
        default: 'UPLOADED'
    },
    parsedItems: [{
        name: String,
        price: Number,
        category: String,
        description: String,
        image: String,
        imageStatus: { type: String, enum: ['PENDING', 'SUCCESS', 'FAILED'], default: 'PENDING' },
        imagePrompt: String,
        imageProvider: String,
        generatedAt: Date
    }]
}, {
    timestamps: true
});

module.exports = mongoose.model('MenuImport', menuImportSchema);
