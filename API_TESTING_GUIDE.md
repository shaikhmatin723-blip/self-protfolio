# Frontend-Backend API Connection Guide

## How Your Frontend Connects to Express API

### 1. **Form Submission Flow**
```
User fills form → JavaScript validates → Fetch API sends data → Express processes → Database saves → Response sent back → User sees result
```

### 2. **Enhanced Fetch Implementation**

Your `main.js` now includes:

#### **Request Structure:**
```javascript
const response = await fetch('/contact', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },
    body: JSON.stringify({
        name: 'John Doe',
        email: 'john@example.com',
        subject: 'Hello',
        message: 'Test message'
    })
});
```

#### **Response Handling:**
```javascript
// Success Response (200-299)
{
    "success": true,
    "message": "Thank you for your message!",
    "data": {
        "id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "email": "john@example.com",
        "timestamp": "2024-01-20T10:30:00.000Z"
    }
}

// Error Response (400)
{
    "success": false,
    "message": "Validation failed",
    "errors": [
        "Name must be at least 2 characters",
        "Please provide a valid email address"
    ]
}

// Server Error (500)
{
    "success": false,
    "message": "Sorry, there was an error processing your message."
}
```

### 3. **Error Handling Types**

#### **Network Errors:**
- No internet connection
- Server is down
- Request timeout

#### **HTTP Errors:**
- `400` - Bad Request (validation errors)
- `429` - Too Many Requests (rate limiting)
- `500` - Internal Server Error

#### **Parsing Errors:**
- Invalid JSON response
- Unexpected response format

### 4. **Testing Your API Connection**

#### **Method 1: Use Browser Console**
Open your portfolio in browser, press F12, go to Console tab:

```javascript
// Test API connection
await testAPI()

// Test contact form
await testContactForm()
```

#### **Method 2: Fill Out Contact Form**
1. Go to your portfolio: `http://localhost:3000`
2. Fill out the contact form
3. Submit and watch the console for logs
4. Check your terminal for server logs

#### **Method 3: Use Browser Network Tab**
1. Open Developer Tools (F12)
2. Go to Network tab
3. Submit contact form
4. See the actual HTTP request/response

### 5. **What to Look For**

#### **Successful Submission:**
```
Console Output:
📤 Sending form data to API: {name: "John", email: "john@example.com", ...}
📡 API Response Status: 201
📥 API Response Data: {success: true, message: "Thank you!", ...}
✅ Form submitted successfully

Terminal Output:
📧 Contact form submission received:
Name: John
Email: john@example.com
✅ Contact message saved with ID: 507f1f77bcf86cd799439011
```

#### **Validation Error:**
```
Console Output:
📤 Sending form data to API: {name: "", email: "invalid-email", ...}
📡 API Response Status: 400
❌ API Error (400): {success: false, message: "Validation failed", ...}

User sees: Red error message with validation details
```

#### **Network Error:**
```
Console Output:
❌ Form submission error: TypeError: Failed to fetch

User sees: "Unable to connect to server. Please check your internet connection."
```

### 6. **API Endpoints Available**

#### **POST /contact**
- **Purpose**: Submit contact form
- **Body**: `{name, email, subject, message}`
- **Response**: Success/error with message details

#### **GET /api/projects**
- **Purpose**: Get portfolio projects
- **Response**: Array of project objects

#### **GET /api/contacts** (Admin)
- **Purpose**: Get all contact messages
- **Response**: Array of contact messages

#### **GET /api/contacts/unread** (Admin)
- **Purpose**: Get unread messages only
- **Response**: Array of unread contact messages

### 7. **Common Issues & Solutions**

#### **CORS Errors:**
```
Error: Access to fetch at 'http://localhost:3000/contact' from origin 'null' has been blocked by CORS policy
```
**Solution**: Make sure your Express server has `app.use(cors())` middleware

#### **404 Not Found:**
```
Error: POST http://localhost:3000/contact 404 (Not Found)
```
**Solution**: Check that your server is running and the route exists

#### **JSON Parse Error:**
```
Error: Unexpected token < in JSON at position 0
```
**Solution**: Server is returning HTML instead of JSON (usually an error page)

#### **Network Error:**
```
Error: TypeError: Failed to fetch
```
**Solution**: Check if server is running on correct port

### 8. **Development vs Production**

#### **Development (localhost):**
```javascript
// Relative URLs work because frontend and backend are on same domain
fetch('/contact', {...})
```

#### **Production (different domains):**
```javascript
// You might need absolute URLs
fetch('https://your-api-domain.com/contact', {...})
```

### 9. **Security Considerations**

- ✅ **Input validation** on both frontend and backend
- ✅ **HTTPS** in production
- ✅ **Rate limiting** to prevent spam
- ✅ **CORS** properly configured
- ✅ **Environment variables** for sensitive data

### 10. **Next Steps**

1. **Test the connection** using browser console functions
2. **Set up MongoDB Atlas** for data persistence
3. **Add email notifications** when forms are submitted
4. **Implement admin dashboard** to view messages
5. **Add authentication** for admin features

Your frontend and backend are now properly connected with comprehensive error handling!