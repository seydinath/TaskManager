# Quick Start Guide - Task Manager API

## 5 Minute Setup

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Configure Environment
Copy `.env.example` to `.env` and add your credentials:
```bash
cp .env.example .env
```

**Required Settings:**
```env
MONGODB_URI=mongodb://localhost:27017/task-manager
JWT_SECRET=your_random_secret_key_here
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

### Step 3: Start MongoDB
If using local MongoDB:
```bash
mongod
```

Or use MongoDB Atlas (cloud) and update `MONGODB_URI` with your connection string.

### Step 4: Run the Server
```bash
npm run dev
```

Server starts at `http://localhost:5000`

---

## Quick API Test

### Test 1: Sign Up
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User"
  }'
```

**Save the `token` from the response!**

### Test 2: Create a Task
```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Task",
    "description": "Testing the API",
    "priority": "high"
  }'
```

### Test 3: Get All Tasks
```bash
curl -X GET http://localhost:5000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Test 4: Complete a Task
Replace `{task_id}` with an actual task ID:
```bash
curl -X PATCH http://localhost:5000/api/tasks/{task_id}/toggle \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## Using Postman

1. **Create a new request** → POST → `http://localhost:5000/api/auth/login`
2. **Body** (raw JSON):
   ```json
   {
     "email": "test@example.com",
     "password": "password123"
   }
   ```
3. **Send** and copy the token
4. **Create another request** → GET → `http://localhost:5000/api/tasks`
5. **Authorization tab** → Type: Bearer Token → Paste token
6. **Send** → See your tasks!

---

## Troubleshooting

### "MongoDB connection failed"
- Ensure MongoDB is running locally, OR
- Update `MONGODB_URI` with a valid MongoDB Atlas URL

### "Invalid token"
- Token may have expired (7 days by default)
- Need to login again to get a new token
- Ensure token is in `Authorization: Bearer {token}` format

### "Not authorized to access this task"
- You can only access tasks you created
- Each user's tasks are isolated by their user ID

### "Port 5000 already in use"
- Change PORT in `.env` to 5001, 5002, etc.
- Or kill the process using port 5000

---

## Key Files to Know

| File | Purpose |
|------|---------|
| `server.js` | Entry point - starts the server |
| `src/app.js` | Express app configuration |
| `src/controllers/authController.js` | Authentication logic |
| `src/controllers/taskController.js` | Task CRUD operations |
| `src/middleware/verifyToken.js` | JWT verification |
| `src/middleware/errorHandler.js` | Error handling |
| `src/models/User.js` | User database schema |
| `src/models/Task.js` | Task database schema |

---

## What's Implemented

✅ JWT Authentication  
✅ Google OAuth  
✅ Password Hashing (bcryptjs)  
✅ Task CRUD Operations  
✅ Ownership Verification  
✅ Input Sanitization  
✅ Rate Limiting  
✅ Error Handling  
✅ Security Headers (Helmet)  
✅ XSS Protection  

---

## Next Steps

1. **Test all endpoints** using provided examples
2. **Read README.md** for full API documentation
3. **Review security practices** in the code
4. **Set up a frontend** to consume the API
5. **Deploy to production** (change secrets, enable HTTPS)

---

## Common Tasks

### Create a task with a due date
```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Project deadline",
    "priority": "high",
    "dueDate": "2026-03-15T14:30:00Z"
  }'
```

### Filter completed tasks
```bash
curl "http://localhost:5000/api/tasks?completed=true" \
  -H "Authorization: Bearer {token}"
```

### Filter by priority
```bash
curl "http://localhost:5000/api/tasks?priority=high" \
  -H "Authorization: Bearer {token}"
```

### Logout
```bash
curl -X POST http://localhost:5000/api/auth/logout \
  -H "Authorization: Bearer {token}"
```

---

## Production Checklist

Before deploying to production:

- [ ] Change `JWT_SECRET` to a long random string
- [ ] Set `NODE_ENV=production`
- [ ] Use a managed MongoDB service (Atlas, Cloud MongDB, etc.)
- [ ] Enable HTTPS/SSL certificate
- [ ] Set `FRONTEND_URL` to your actual frontend domain
- [ ] Update Google OAuth redirect URIs
- [ ] Add CORS configuration if needed
- [ ] Set up monitoring and logging
- [ ] Regular database backups
- [ ] Rate limiting configuration review
- [ ] Security audit of environment variables

---

Happy Task Managing! 🚀
