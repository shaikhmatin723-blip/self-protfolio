// Import mongoose for MongoDB connection
const mongoose = require('mongoose');

// ========================================
// DATABASE CONNECTION CONFIGURATION
// ========================================

// Function to connect to MongoDB Atlas
const connectDB = async () => {
    try {
        // Get MongoDB connection string from environment variables
        const mongoURI = process.env.DATABASE_URL;
        
        // Check if connection string exists
        if (!mongoURI) {
            throw new Error('DATABASE_URL environment variable is not defined');
        }
        
        console.log('🔄 Connecting to MongoDB Atlas...');
        
        // Connect to MongoDB with options
        const connection = await mongoose.connect(mongoURI, {
            // Connection options for better performance and reliability
            
            // Use new URL parser (recommended)
            useNewUrlParser: true,
            
            // Use new Server Discovery and Monitoring engine
            useUnifiedTopology: true,
            
            // Maximum number of connections in the connection pool
            maxPoolSize: 10,
            
            // Close connections after 30 seconds of inactivity
            serverSelectionTimeoutMS: 5000,
            
            // Keep trying to send operations for 30 seconds
            socketTimeoutMS: 45000,
            
            // Database name (optional - can be in connection string)
            dbName: 'portfolio'
        });
        
        // Log successful connection
        console.log(`✅ MongoDB Connected: ${connection.connection.host}`);
        console.log(`📊 Database: ${connection.connection.name}`);
        
        return connection;
        
    } catch (error) {
        // Log connection error with details
        console.error('❌ MongoDB connection error:');
        console.error('Error message:', error.message);
        
        // Provide helpful error messages for common issues
        if (error.message.includes('MONGODB_URI')) {
            console.error('💡 Make sure to set MONGODB_URI in your .env file');
        } else if (error.message.includes('authentication')) {
            console.error('💡 Check your MongoDB username and password');
        } else if (error.message.includes('network')) {
            console.error('💡 Check your internet connection and MongoDB Atlas network access');
        }
        
        // Exit the application if database connection fails
        process.exit(1);
    }
};

// ========================================
// CONNECTION EVENT HANDLERS
// ========================================

// Handle connection events for better monitoring
mongoose.connection.on('connected', () => {
    console.log('🟢 Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
    console.error('🔴 Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('🟡 Mongoose disconnected from MongoDB');
});

// Handle application termination gracefully
process.on('SIGINT', async () => {
    try {
        await mongoose.connection.close();
        console.log('👋 MongoDB connection closed through app termination');
        process.exit(0);
    } catch (error) {
        console.error('Error closing MongoDB connection:', error);
        process.exit(1);
    }
});

// ========================================
// UTILITY FUNCTIONS
// ========================================

// Function to check database connection status
const checkConnection = () => {
    const state = mongoose.connection.readyState;
    const states = {
        0: 'disconnected',
        1: 'connected',
        2: 'connecting',
        3: 'disconnecting'
    };
    
    return {
        status: states[state],
        isConnected: state === 1
    };
};

// Function to get database statistics
const getDatabaseStats = async () => {
    try {
        if (!mongoose.connection.db) {
            throw new Error('Database not connected');
        }
        
        const stats = await mongoose.connection.db.stats();
        return {
            collections: stats.collections,
            dataSize: `${(stats.dataSize / 1024 / 1024).toFixed(2)} MB`,
            indexSize: `${(stats.indexSize / 1024 / 1024).toFixed(2)} MB`,
            objects: stats.objects
        };
    } catch (error) {
        console.error('Error getting database stats:', error);
        return null;
    }
};

// Export functions for use in other files
module.exports = {
    connectDB,
    checkConnection,
    getDatabaseStats
};

// ========================================
// BEGINNER EXPLANATION
// ========================================

/*
What this file does:

1. CONNECTS TO MONGODB ATLAS:
   - Uses the connection string from your .env file
   - Handles connection errors gracefully
   - Provides helpful error messages

2. MONITORS CONNECTION:
   - Logs when connected/disconnected
   - Handles app shutdown gracefully
   - Provides connection status functions

3. CONFIGURATION OPTIONS:
   - maxPoolSize: How many connections to keep open
   - timeouts: How long to wait for operations
   - dbName: Which database to use

4. ERROR HANDLING:
   - Catches common connection issues
   - Provides helpful debugging tips
   - Exits app if connection fails

Usage in your server.js:
const { connectDB } = require('./config/database');
await connectDB();
*/