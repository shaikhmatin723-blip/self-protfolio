// Import required packages
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config(); // Load environment variables from .env file

// Import database connection and models
const { connectDB } = require('./config/database');
const Contact = require('./models/Contact');

// Create Express application instance
const app = express();

// Set the port - use environment variable or default to 3000
const PORT = process.env.PORT || 3000;

// ========================================
// MIDDLEWARE SETUP
// ========================================

// Enable CORS - allows frontend to communicate with backend
app.use(cors());

// Parse JSON bodies - allows us to read JSON data from requests
app.use(express.json());

// Parse URL-encoded bodies - handles form submissions
app.use(express.urlencoded({ extended: true }));

// Serve static files from client directory
// This makes your HTML, CSS, JS files accessible via browser
app.use(express.static(path.join(__dirname, 'client')));

// ========================================
// ROUTES
// ========================================

// Root route - serves your portfolio homepage
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'client', 'index.html'));
});

// API route for contact form submission
app.post('/contact', async (req, res) => {
    try {
        // Extract form data from request body
        const { name, email, subject, message } = req.body;
        
        // Log the received data (for development)
        console.log('📧 Contact form submission received:');
        console.log('Name:', name);
        console.log('Email:', email);
        console.log('Subject:', subject);
        
        // Basic validation (Mongoose will also validate)
        if (!name || !email || !subject || !message) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }
        
        // Create new contact document
        const newContact = new Contact({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            subject: subject.trim(),
            message: message.trim(),
            ipAddress: req.ip || req.connection.remoteAddress,
            userAgent: req.get('User-Agent')
        });
        
        // Save to MongoDB Atlas
        const savedContact = await newContact.save();
        
        console.log(`✅ Contact message saved with ID: ${savedContact._id}`);
        
        // Send success response
        res.status(201).json({
            success: true,
            message: 'Thank you for your message! I will get back to you soon.',
            data: {
                id: savedContact._id,
                name: savedContact.name,
                email: savedContact.email,
                subject: savedContact.subject,
                timestamp: savedContact.createdAt
            }
        });
        
    } catch (error) {
        console.error('❌ Error saving contact message:', error);
        
        // Handle Mongoose validation errors
        if (error.name === 'ValidationError') {
            const validationErrors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: validationErrors
            });
        }
        
        // Handle other errors
        res.status(500).json({
            success: false,
            message: 'Sorry, there was an error processing your message. Please try again.'
        });
    }
});

// API route to get all contact messages (admin use)
app.get('/api/contacts', async (req, res) => {
    try {
        // Get all contact messages, newest first
        const contacts = await Contact.find()
            .sort({ createdAt: -1 })
            .select('-__v'); // Exclude version field
        
        res.json({
            success: true,
            count: contacts.length,
            contacts: contacts
        });
        
    } catch (error) {
        console.error('Error fetching contacts:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching contact messages'
        });
    }
});

// API route to get unread contact messages
app.get('/api/contacts/unread', async (req, res) => {
    try {
        const unreadContacts = await Contact.getUnreadMessages();
        
        res.json({
            success: true,
            count: unreadContacts.length,
            contacts: unreadContacts
        });
        
    } catch (error) {
        console.error('Error fetching unread contacts:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching unread messages'
        });
    }
});

// API route to get all projects (for future use)
app.get('/api/projects', (req, res) => {
    // TODO: Later you'll fetch this from MongoDB
    // For now, return sample data
    const sampleProjects = [
        {
            id: 1,
            title: 'E-Commerce Website',
            description: 'A full-stack e-commerce platform',
            technologies: ['Node.js', 'Express', 'MongoDB'],
            github: 'https://github.com/yourusername/ecommerce',
            demo: 'https://your-ecommerce-demo.com'
        },
        {
            id: 2,
            title: 'Task Management App',
            description: 'A responsive task management application',
            technologies: ['HTML', 'CSS', 'JavaScript'],
            github: 'https://github.com/yourusername/task-app',
            demo: 'https://your-task-demo.com'
        }
    ];
    
    res.json({
        success: true,
        projects: sampleProjects
    });
});

// ========================================
// ERROR HANDLING MIDDLEWARE
// ========================================

// Global error handler
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    res.status(500).json({
        success: false,
        message: 'Something went wrong on the server'
    });
});

// ========================================
// START SERVER WITH DATABASE CONNECTION
// ========================================

// Function to start the server
const startServer = async () => {
    try {
        // Connect to MongoDB Atlas first
        await connectDB();
        
        // Start the Express server after database connection
        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
            console.log(`📁 Serving static files from: ${path.join(__dirname, 'client')}`);
            console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`📊 Database: Connected to MongoDB Atlas`);
        });
        
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

// Start the server
startServer();

// Handle graceful shutdown
process.on('SIGTERM', () => {
    console.log('👋 SIGTERM received, shutting down gracefully');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('👋 SIGINT received, shutting down gracefully');
    process.exit(0);
});