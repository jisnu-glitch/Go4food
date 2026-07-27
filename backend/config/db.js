const mongoose = require('mongoose')
const connectDB = async ()=>{
    if (mongoose.connection.readyState >= 1) {
        return;
    }

    if (!process.env.MONGO_URI) {
        console.error("MONGO_URI is not defined in the environment variables.");
        return;
    }

    try{
        await mongoose.connect(process.env.MONGO_URI)
        console.log('DB CONNECTED');
    }
    catch(err){
        console.error('DB connection error:', err);
    }
}

module.exports =connectDB