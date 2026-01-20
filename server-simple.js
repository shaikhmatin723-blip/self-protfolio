// Simple server without MongoDB - for testing
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'client')));

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'client', 'index.html'));
});

// Simple contact form (no database)
app.post('/contact', (req, res) => {
    const { name, email, subject, message } = req.body;
    
    console.log('📧 Contact form received:');
    console.log('Name:', name);
    console.log('Email:', email);
    console.log('Subject:', subject);
    console.log('Message:', message);
    
    res.json({
        success: true,
        message: 'Thank you for your message! (Saved locally for now)',
        data: { name, email, subject, timestamp: new Date().toISOString() }
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📁 Serving files from: ${path.join(__dirname, 'client')}`);
    console.log(`⚠️  Running without database - install mongoose to enable MongoDB`);
});