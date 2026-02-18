# 🛠️ Development Setup Guide

Complete guide to setting up the Task Manager API for local development and testing.

---

## Prerequisites

### System Requirements
- **Node.js:** v14 or higher (v16+ recommended)
- **npm:** v6 or higher
- **MongoDB:** Community Edition or Atlas (cloud)
- **Git:** For version control

### Verify Installation
```bash
node --version    # Should be v14+
npm --version     # Should be v6+
mongodb --version # Optional, only if local
```

---

## Step-by-Step Setup

### 1. Clone/Initialize Project

If you haven't already:
```bash
cd /path/to/TaskManager
git init
git config user.email "your@email.com"
git config user.name "Your Name"
```

Verify git is set up:
```bash
git status
```

### 2. Install Dependencies

```bash
npm install
```

This installs all libraries listed in `package.json`:
- Express (web server)
- Mongoose (MongoDB)
- JWT (authentication)
- Passport (OAuth)
- Helmet (security)
- And more...

**Installation time:** 2-5 minutes

**Verify installation:**
```bash
npm list
```

You should see the dependency tree without errors.

### 3. Setup MongoDB

#### Option A: Local MongoDB (Recommended for Development)

**Install MongoDB Community:**

**Windows:**
1. Download from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Run installer (MSI)
3. Choose "Install MongoDB as a Service"
4. MongoDB starts automatically

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu):**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-5.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/5.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-5.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

**Verify MongoDB is running:**
```bash
# Should connect without errors
mongosh
# Type: exit
```

#### Option B: MongoDB Atlas (Cloud - Recommended for Production)

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Click "Try Free"
3. Create account
4. Create cluster (free tier available)
5. Get connection string:
   - Click "Connect"
   - Choose "Connect your application"
   - Copy connection string
   - Replace `<password>` with your password
   - Copy full URI

Example Atlas URI:
```
mongodb+srv://username:password@cluster.mongodb.net/task-manager?retryWrites=true&w=majority
```

### 4. Configure Environment Variables

Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Or on Windows:
```powershell
Copy-Item .env.example .env
```

Edit `.env` with your configuration:

**For Local MongoDB:**
```env
MONGODB_URI=mongodb://localhost:27017/task-manager
JWT_SECRET=your_super_secret_key_change_me_in_production_use_a_long_random_string_32_characters_minimum
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=7

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

**For MongoDB Atlas:**
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/task-manager?retryWrites=true&w=majority
```

### 5. Setup Google OAuth (Optional)

To use Google login, you need OAuth credentials:

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create new project or select existing
3. Search for "Google+ API" and enable it
4. Go to "Credentials" → "Create Credentials" → "OAuth Client ID"
5. Choose "Web application"
6. Add authorized redirect URIs:
   - `http://localhost:5000/api/auth/google/callback`
7. Copy **Client ID** and **Client Secret** into `.env`

**Without Google OAuth:** 
- Leave these blank or use placeholder values
- JWT/local auth still works
- OAuth endpoints return 400

### 6. Start the Server

```bash
npm run dev
```

**Expected output:**
```
MongoDB Connected: localhost
Server running on port 5000 in development mode
```

**Verify it's working:**
```bash
curl http://localhost:5000/api/health
```

Should return:
```json
{"success": true, "message": "Server is running"}
```

---

## Common Setup Issues

### Issue: "Cannot find module 'express'"

**Solution:** Run `npm install`

```bash
npm install
```

### Issue: "MongoDB connection failed"

**Cause:** MongoDB not running or wrong connection string

**Solutions:**
1. Check if MongoDB is running:
   ```bash
   # Mac/Linux
   brew services list | grep mongodb
   
   # Windows
   tasklist | findstr mongod
   ```

2. If not running, start it:
   ```bash
   # Mac/Linux
   brew services start mongodb-community
   
   # Windows - should auto-start
   ```

3. Check connection string in `.env`:
   ```env
   MONGODB_URI=mongodb://localhost:27017/task-manager
   ```

4. Test connection manually:
   ```bash
   mongosh "mongodb://localhost:27017/task-manager"
   # Type: exit
   ```

### Issue: "Port 5000 already in use"

**Solution:** Change port in `.env`:
```env
PORT=5001
```

Or kill process using port:
```bash
# Mac/Linux
lsof -ti:5000 | xargs kill -9

# Windows
Get-Process -NameMatch node | Stop-Process -Force
```

### Issue: ".env file not found"

```bash
# Copy the example file
cp .env.example .env

# Edit with your values
# On Windows use:
# copy .env.example .env
```

### Issue: "Invalid JWT_SECRET" error

**Solution:** Make sure JWT_SECRET is set in `.env`:
```env
JWT_SECRET=your_random_secret_string_at_least_10_characters
```

### Issue: "Google OAuth credentials not working"

**Solutions:**
1. Verify credentials in `.env`
2. Check redirect URI matches exactly:
   - In code: `http://localhost:5000/api/auth/google/callback`
   - In Google Cloud Console: Same URL
3. For local testing, both must have `http://` (not https)

### Issue: "Nodemon not found"

**Solution:** Install dev dependencies:
```bash
npm install
```

If still failing:
```bash
npm install -g nodemon
```

Or use regular node:
```bash
node server.js
```

---

## Development Workflow

### Terminal 1: Start MongoDB (if local)

```bash
# This depends on your system
# Usually auto-starts on Windows
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

### Terminal 2: Start Server

```bash
npm run dev
```

Watch for this output:
```
MongoDB Connected: localhost
Server running on port 5000 in development mode
```

### Terminal 3: Run Tests/Curl Commands

```bash
# Test health endpoint
curl http://localhost:5000/api/health

# Create account
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

---

## Environment Variables Explained

| Variable | Purpose | Example |
|----------|---------|---------|
| `MONGODB_URI` | Database connection | `mongodb://localhost:27017/task-manager` |
| `JWT_SECRET` | Token signing key | `my_super_secret_key_at_least_32_chars` |
| `JWT_EXPIRE` | Token lifetime | `7d` |
| `JWT_COOKIE_EXPIRE` | Cookie lifetime (days) | `7` |
| `GOOGLE_CLIENT_ID` | OAuth app ID | `123456789.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | OAuth app secret | `abc123xyz789` |
| `GOOGLE_CALLBACK_URL` | OAuth redirect | `http://localhost:5000/api/auth/google/callback` |
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment mode | `development` or `production` |
| `FRONTEND_URL` | Frontend domain | `http://localhost:3000` |

---

## Testing Setup

### Using cURL (Command Line)

```bash
# Signup
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@test.com",
    "password": "SecurePass123",
    "name": "Alice"
  }'

# Save the returned token

# Create task (replace TOKEN with actual token)
curl -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Task",
    "priority": "high"
  }'
```

### Using Postman

1. Download [Postman](https://www.postman.com)
2. Create new collection "Task Manager"
3. Create request: `POST` → `http://localhost:5000/api/auth/signup`
4. Body (raw JSON):
   ```json
   {
     "email": "postman@test.com",
     "password": "PostmanPass123",
     "name": "Postman"
   }
   ```
5. Send and save token from response
6. In Authorization tab, select "Bearer Token"
7. Paste token
8. Create more requests as needed

### Using Thunder Client (VS Code)

1. Install Thunder Client extension
2. Click Thunder Client icon in sidebar
3. Create new request
4. Enter URL and method
5. Set headers and body
6. Send request

---

## Database Management

### View Collections

**Using Mongosh (CLI):**
```bash
mongosh
use task-manager
show collections
db.users.find()
db.tasks.find()
```

**Using MongoDB Compass (GUI):**
1. Download [MongoDB Compass](https://www.mongodb.com/products/compass)
2. Click "New Connection"
3. Default local: `mongodb://localhost:27017`
4. Click "Connect"
5. Browse collections
6. View/edit documents

### Useful MongoDB Commands

```javascript
// Connect to task-manager database
use task-manager

// View all users
db.users.find().pretty()

// View user by email
db.users.findOne({ email: "alice@example.com" })

// View all tasks
db.tasks.find().pretty()

// View tasks for specific user
db.tasks.find({ user: ObjectId("507f1f77bcf86cd799439011") })

// Count documents
db.users.countDocuments()
db.tasks.countDocuments()

// Delete all tasks (be careful!)
db.tasks.deleteMany({})

// Drop entire collection
db.users.drop()
```

---

## Debugging Tips

### Enable Detailed Logging

Add to `src/app.js`:
```javascript
// At the top
const morgan = require('morgan'); // Install: npm install morgan
app.use(morgan('dev'));
```

### Inspect Request/Response

Use Postman's "Console" to see:
- Request headers
- Request body
- Response headers
- Response body

### Check Node Process

```bash
# See running Node processes
ps aux | grep node

# Kill specific process by PID
kill -9 <PID>

# On Windows
Get-Process node
Stop-Process -Name node -Force
```

### MongoDB Query Logging

In `src/config/database.js`:
```javascript
mongoose.set('debug', true); // Logs all queries
```

### JWT Debugging

Decode JWT at [jwt.io](https://jwt.io):
1. Go to jwt.io
2. Paste token in "Encoded" section
3. See decoded payload and verify signature

---

## Security During Development

⚠️ **IMPORTANT:** Never commit `.env` to git!

```bash
# Verify .env is ignored
cat .gitignore | grep ".env"
```

Should include:
```
.env
.env.local
```

### Setting Strong JWT_SECRET

**Bad examples:**
```env
JWT_SECRET=secret
JWT_SECRET=1234567890
JWT_SECRET=password
```

**Good examples:**
```env
JWT_SECRET=a4f8j2k9s6l1p3q5w7e9r2t4y6u8i0o2x5c3v1b9
JWT_SECRET=x7K@mP2!dR8$vL4&jQ9%sN5^wT3*hY6-bF1+zX8
```

Generate strong secret:
```bash
# macOS/Linux
openssl rand -base64 32

# Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Performance Tips

### Monitor Memory Usage

```bash
# Watch server memory
watch -n 1 'ps aux | grep node'

# On Windows
while($true) { Get-Process node | Select-Object Name, WorkingSet; Start-Sleep -Seconds 1 }
```

### View Event Loop Lag

Add to `server.js`:
```javascript
setInterval(() => {
  console.log('Memory:', Math.round(process.memoryUsage().heapUsed / 1024 / 1024), 'MB');
}, 5000);
```

---

## Deployment Preparation

Before deploying:

1. **Security Check**
   - [ ] JWT_SECRET is strong
   - [ ] No secrets in `.env` committed
   - [ ] All environment variables set

2. **Testing**
   - [ ] All endpoints tested
   - [ ] Error cases tested
   - [ ] Rate limiting tested

3. **Database**
   - [ ] MongoDB Atlas configured
   - [ ] Database backups enabled
   - [ ] Connection string updated

4. **Monitoring**
   - [ ] Error logging setup
   - [ ] Performance monitoring
   - [ ] Security alerts

---

## Next Steps

1. ✅ Complete setup from above
2. 📖 Read [QUICKSTART.md](QUICKSTART.md)
3. 🧪 Run tests from [TESTING.md](TESTING.md)
4. 🔐 Study [SECURITY.md](SECURITY.md)
5. 🚀 Deploy when ready

---

## Getting Help

### Common Documentation
- **Setup Issues:** This file (SETUP.md)
- **Quick Testing:** QUICKSTART.md
- **Full API:** README.md
- **Security Details:** SECURITY.md
- **Testing Guide:** TESTING.md

### Error Solving Process

1. Read error message carefully
2. Check `.env` configuration
3. Verify MongoDB is running
4. Check port is available
5. Review relevant documentation
6. Clear node_modules and reinstall if needed:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

---

**Happy Developing! 🚀**
