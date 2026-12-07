const mongoose = require('mongoose');
require('dotenv').config();

// Define MongoDB connection URL
const mongoURL = process.env.MONGODB_URL_LOCAL;

// Connect to MongoDB
mongoose.connect(mongoURL)
.then(() => {
    console.log('Connected to MongoDB server');
})
.catch((err) => {
    console.error('MongoDB connection error:', err);
});

// Get database connection
const db = mongoose.connection;

// Event listeners
db.on('disconnected', () => {
    console.log('MongoDB disconnected');
});

// Export database connection
module.exports = db;