const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// MongoDB connection (Optional - will use local or Atlas string from .env)
const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/stock_analytics';
mongoose.connect(mongoURI)
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.log('MongoDB connection error:', err));

// Basic Route
app.get('/', (req, res) => {
    res.send('Stock Market Analytics API is running...');
});

// Proxy to ML Service
app.get('/api/stock/:symbol', async (req, res) => {
    try {
        const { symbol } = req.params;
        // Predicting through Python FastAPI service running on port 8000
        const response = await axios.get(`http://localhost:8000/predict/${symbol}`);
        res.json(response.data);
    } catch (error) {
        console.error('Error fetching stock data:', error.message);
        res.status(500).json({ error: 'Failed to fetch stock prediction' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
