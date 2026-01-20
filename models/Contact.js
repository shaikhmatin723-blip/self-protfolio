// Import mongoose library for MongoDB operations
const mongoose = require('mongoose');

// ========================================
// CONTACT MESSAGE SCHEMA DEFINITION
// ========================================

// Schema defines the structure of documents in MongoDB
// Think of it like a blueprint for your data
const contactSchema = new mongoose.Schema({
    // Name field - required string with validation
    name: {
        type: String,           // Data type: text
        required: [true, 'Name is required'],  // Must be provided
        trim: true,             // Remove extra spaces
        minlength: [2, 'Name must be at least 2 characters'],
        maxlength: [50, 'Name cannot exceed 50 characters']
    },
    
    // Email field - required with email validation
    email: {
        type: String,
        required: [true, 'Email is required'],
        trim: true,
        lowercase: true,        // Convert to lowercase
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            'Please provide a valid email address'
        ]
    },
    
    // Subject field - required string
    subject: {
        type: String,
        required: [true, 'Subject is required'],
        trim: true,
        minlength: [5, 'Subject must be at least 5 characters'],
        maxlength: [100, 'Subject cannot exceed 100 characters']
    },
    
    // Message field - required with length validation
    message: {
        type: String,
        required: [true, 'Message is required'],
        trim: true,
        minlength: [10, 'Message must be at least 10 characters'],
        maxlength: [1000, 'Message cannot exceed 1000 characters']
    },
    
    // Status field - to track if message was read/replied
    status: {
        type: String,
        enum: ['new', 'read', 'replied'],  // Only these values allowed
        default: 'new'          // Default value when created
    },
    
    // IP address for security/tracking (optional)
    ipAddress: {
        type: String,
        default: null
    },
    
    // User agent (browser info) for analytics
    userAgent: {
        type: String,
        default: null
    }
}, {
    // Schema options
    timestamps: true,           // Automatically adds createdAt and updatedAt
    collection: 'contacts'      // Collection name in MongoDB
});

// ========================================
// SCHEMA METHODS (OPTIONAL)
// ========================================

// Instance method - can be called on individual documents
contactSchema.methods.markAsRead = function() {
    this.status = 'read';
    return this.save();
};

// Static method - can be called on the model itself
contactSchema.statics.getUnreadMessages = function() {
    return this.find({ status: 'new' }).sort({ createdAt: -1 });
};

// Virtual property - computed field (not stored in database)
contactSchema.virtual('isNew').get(function() {
    return this.status === 'new';
});

// ========================================
// MIDDLEWARE (HOOKS)
// ========================================

// Pre-save middleware - runs before saving to database
contactSchema.pre('save', function(next) {
    // 'this' refers to the document being saved
    console.log(`Saving contact message from: ${this.email}`);
    next(); // Continue with save operation
});

// Post-save middleware - runs after saving to database
contactSchema.post('save', function(doc) {
    console.log(`✅ Contact message saved with ID: ${doc._id}`);
});

// ========================================
// CREATE AND EXPORT MODEL
// ========================================

// Create model from schema
// Model = constructor function for creating documents
const Contact = mongoose.model('Contact', contactSchema);

// Export the model so other files can use it
module.exports = Contact;

// ========================================
// USAGE EXAMPLES (FOR REFERENCE)
// ========================================

/*
// Creating a new contact message:
const newContact = new Contact({
    name: 'John Doe',
    email: 'john@example.com',
    subject: 'Hello',
    message: 'This is a test message'
});

// Save to database:
await newContact.save();

// Find all contacts:
const allContacts = await Contact.find();

// Find unread messages:
const unreadMessages = await Contact.getUnreadMessages();

// Mark message as read:
await contact.markAsRead();
*/