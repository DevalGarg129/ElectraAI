require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');

// --- STARTUP VALIDATION ---
const requiredEnv = ['MONGO_URI', 'JWT_SECRET', 'GEMINI_API_KEY'];
const missingEnv = requiredEnv.filter(env => !process.env[env]);

if (missingEnv.length > 0) {
    console.error('❌ FATAL ERROR: Missing environment variables:', missingEnv.join(', '));
    console.error('Please check your microservices/auth-service/.env file.');
    process.exit(1);
}
// --------------------------

const app = express();
const PORT = process.env.AUTH_PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ Successfully connected to MongoDB'))
    .catch(err => {
        console.error('❌ MongoDB Connection Error!');
        console.error('Message:', err.message);
        console.error('Please ensure MongoDB is running and your MONGO_URI is correct.');
    });

app.get('/', (req, res) => {
    res.send('ElectraAI API is running...');
});

app.listen(PORT, () => {
    console.log(`🚀 ElectraAI Backend running on port ${PORT}`);
});
