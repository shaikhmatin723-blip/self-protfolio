# MongoDB Atlas Setup Guide

## What is MongoDB Atlas?
MongoDB Atlas is a cloud database service - think of it as your database living on the internet instead of your computer. It's free for small projects!

## Step-by-Step Setup

### 1. Create MongoDB Atlas Account
1. Go to [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Click "Try Free"
3. Sign up with your email
4. Verify your email address

### 2. Create a New Cluster
1. After logging in, click "Build a Database"
2. Choose "M0 Sandbox" (FREE tier)
3. Select a cloud provider (AWS recommended)
4. Choose a region close to you
5. Name your cluster (e.g., "portfolio-cluster")
6. Click "Create Cluster"

### 3. Create Database User
1. Go to "Database Access" in the left sidebar
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Create a username (e.g., "portfoliouser")
5. Generate a secure password (SAVE THIS!)
6. Set privileges to "Read and write to any database"
7. Click "Add User"

### 4. Configure Network Access
1. Go to "Network Access" in the left sidebar
2. Click "Add IP Address"
3. Choose "Allow Access from Anywhere" (for development)
   - In production, you'd restrict this to specific IPs
4. Click "Confirm"

### 5. Get Connection String
1. Go to "Database" in the left sidebar
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Select "Node.js" and version "4.1 or later"
5. Copy the connection string
6. It looks like: `mongodb+srv://username:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`

### 6. Update Your .env File
1. Open your `.env` file
2. Replace the MONGODB_URI line with your connection string
3. Replace `<password>` with your actual database user password
4. Add your database name at the end

Example:
```
MONGODB_URI=mongodb+srv://portfoliouser:yourpassword@cluster0.xxxxx.mongodb.net/portfolio?retryWrites=true&w=majority
```

## Important Notes

### Security Tips:
- ✅ Never commit your .env file to Git (it's in .gitignore)
- ✅ Use a strong password for your database user
- ✅ In production, restrict network access to specific IPs

### Connection String Parts:
- `portfoliouser` - Your database username
- `yourpassword` - Your database user password
- `cluster0.xxxxx.mongodb.net` - Your cluster address
- `portfolio` - Your database name (you choose this)

### Common Issues:
1. **Authentication failed**: Check username/password
2. **Network timeout**: Check network access settings
3. **Database not found**: MongoDB creates databases automatically when first used

## Testing Your Connection

After updating your .env file:

1. Make sure mongoose is installed:
   ```cmd
   npm install mongoose
   ```

2. Start your server:
   ```cmd
   npm run dev
   ```

3. Look for these messages:
   ```
   🔄 Connecting to MongoDB Atlas...
   ✅ MongoDB Connected: cluster0.xxxxx.mongodb.net
   📊 Database: portfolio
   ```

4. Test the contact form on your website
5. Check MongoDB Atlas dashboard to see your data

## Viewing Your Data

1. Go to MongoDB Atlas dashboard
2. Click "Browse Collections" on your cluster
3. You'll see your "contacts" collection with submitted messages

## Next Steps

Once connected, your contact form will:
- ✅ Save messages to MongoDB Atlas
- ✅ Validate data before saving
- ✅ Handle errors gracefully
- ✅ Provide detailed logging

Your database is now ready for production use!