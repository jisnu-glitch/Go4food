const mongoose = require('mongoose')
const connectDB = async ()=>{
    if (mongoose.connection.readyState >= 1) {
        return;
    }

    if (!process.env.MONGO_URI) {
        throw new Error("MONGO_URI is not defined in the environment variables.");
    }

    // Safely log the connection string for debugging (masks the password)
    const maskedUri = process.env.MONGO_URI.replace(/:([^@:]+)@/, ':****@');
    console.log("Database connection attempt with URI:", maskedUri);
    console.log("URI Length:", process.env.MONGO_URI.length);
    console.log("URI Starts with quote:", process.env.MONGO_URI.startsWith('"') || process.env.MONGO_URI.startsWith("'"));

    try{
        await mongoose.connect(process.env.MONGO_URI)
        console.log('DB CONNECTED');
    }
    catch(err){
        console.error('DB connection error:', err);
        throw err;
    }
}

module.exports =connectDB