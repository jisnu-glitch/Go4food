const express= require('express')
const dotenv= require('dotenv')
const cors= require('cors')
const path= require('path')
const connectDB= require('./config/db')

dotenv.config();

connectDB()

const app= express()
app.use(express.json())
app.use(cors())

// Await database connection before processing any requests in serverless environment
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('Database connection middleware error:', err);
    res.status(500).json({ 
      message: "Database connection failed", 
      error: err.message 
    });
  }
});

app.use('/api/auth',require('./routes/authRoutes'))
app.use("/api/foods", require("./routes/foodRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/uploads", express.static('uploads'))
app.use('/api/cart',require('./routes/cartRoutes'))
app.use('/api/users',require('./routes/userRoutes'))
app.use('/api/menu-import', require('./routes/menuImportRoutes'))
app.use('/api/demo/menu-import', require('./routes/demoMenuImportRoutes'))
const getTempDir = () => {
  return process.env.VERCEL ? "/tmp" : path.join(__dirname, "temp_uploads");
};
app.use('/temp_uploads', express.static(getTempDir()))

const PORT = process.env.PORT || 5000

if (process.env.NODE_ENV != "production"){
  app.listen(PORT,()=>{
    console.log(`Server running on port ${PORT}`);
  })
}
module.exports = app
