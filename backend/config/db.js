const mongoose = require('mongoose')
const uri = "mongodb+srv://23br15569_db_user:ZpApcq1BTf4safHI@cluster0.u7a1ax7.mongodb.net/?appName=Cluster0";

const connectDB = async ()=>{
    console.log(process.env.MONGO_URI);
    try{
        await mongoose.connect(uri)
        console.log('DB CONNECTED');
        
    }
    catch(err){
        console.log(err)
        process.exit(1)
        
    }
}

module.exports =connectDB