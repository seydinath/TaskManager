# Testing Guide

Complete guide for testing all endpoints and security features.

## Prerequisites

- Server running: `npm run dev`
- MongoDB running or connection string in `.env`
- A tool: curl, Postman, Insomnia, or Thunder Client

---

## Authentication Tests

### Test 1: Sign Up

**Endpoint:** `POST /api/auth/signup`

```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "SecurePass123",
    "name": "Alice"
  }'
```

**Expected Response (201):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "alice@example.com",
    "name": "Alice",
    "authProvider": "local"
  }
}
```

**Save the token for next tests!**

### Test 2: Sign Up - Duplicate Email

```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "AnotherPass123",
    "name": "Alice2"
  }'
```

**Expected Response (400):**
```json
{
  "success": false,
  "message": "email already exists"
}
```

### Test 3: Sign Up - Invalid Password (too short)

```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "bob@example.com",
    "password": "short",
    "name": "Bob"
  }'
```

**Expected Response (400):**
```json
{
  "success": false,
  "message": "Password must be at least 6 characters"
}
```

### Test 4: Sign Up - Missing Fields

```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "charlie@example.com"
  }'
```

**Expected Response (400):**
```json
{
  "success": false,
  "message": "Please provide email and password"
}
```

### Test 5: Login - Success

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "SecurePass123"
  }'
```

**Expected Response (200):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "alice@example.com",
    "name": "Alice",
    "authProvider": "local"
  }
}
```

### Test 6: Login - Invalid Credentials

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "alice@example.com",
    "password": "WrongPassword123"
  }'
```

**Expected Response (401):**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

### Test 7: Login - User Doesn't Exist

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "nonexistent@example.com",
    "password": "AnyPassword123"
  }'
```

**Expected Response (401):**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

### Test 8: Rate Limiting - Too Many Login Attempts

Attempt login 6 times within 15 minutes:

```bash
for i in {1..6}; do
  curl -X POST http://localhost:5000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{
      "email": "alice@example.com",
      "password": "WrongPassword'$i'"
    }'
  sleep 1
done
```

**Expected Response on 6th attempt (429):**
```json
{
  "success": false,
  "message": "Too many login attempts. Please try again later."
}
```

### Test 9: Get Current User

```bash
TOKEN="your_token_from_test_1"

curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200):**
```json
{
  "success": true,
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "alice@example.com",
    "name": "Alice",
    "authProvider": "local"
  }
}
```

### Test 10: Protected Route - Missing Token

```bash
curl -X GET http://localhost:5000/api/auth/me
```

**Expected Response (401):**
```json
{
  "success": false,
  "message": "Not authorized to access this route"
}
```

### Test 11: Protected Route - Invalid Token

```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer invalid_token_here"
```

**Expected Response (401):**
```json
{
  "success": false,
  "message": "Not authorized to access this route"
}
```

### Test 12: Logout

```bash
TOKEN="your_token"

curl -X POST http://localhost:5000/api/auth/logout \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## Task Management Tests

**Prerequisites:** Have a valid token from login

### Test 13: Create Task

```bash
TOKEN="your_token"

curl -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Learn Task Manager API",
    "description": "Understand JWT, OAuth, and security best practices",
    "priority": "high",
    "dueDate": "2026-03-15"
  }'
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "Task created successfully",
  "task": {
    "_id": "507f1f77bcf86cd799439012",
    "title": "Learn Task Manager API",
    "description": "Understand JWT, OAuth, and security best practices",
    "completed": false,
    "priority": "high",
    "dueDate": "2026-03-15T00:00:00.000Z",
    "user": "507f1f77bcf86cd799439011",
    "createdAt": "2026-02-18T10:00:00.000Z",
    "updatedAt": "2026-02-18T10:00:00.000Z"
  }
}
```

**Save the `_id` for next tests!**

### Test 14: Create Task - Missing Title

```bash
TOKEN="your_token"

curl -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "description": "This task has no title"
  }'
```

**Expected Response (400):**
```json
{
  "success": false,
  "message": "Please provide a task title"
}
```

### Test 15: Get All Tasks

```bash
TOKEN="your_token"

curl -X GET http://localhost:5000/api/tasks \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200):**
```json
{
  "success": true,
  "count": 1,
  "tasks": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "title": "Learn Task Manager API",
      "description": "Understand JWT, OAuth, and security best practices",
      "completed": false,
      "priority": "high",
      "dueDate": "2026-03-15T00:00:00.000Z",
      "user": "507f1f77bcf86cd799439011",
      "createdAt": "2026-02-18T10:00:00.000Z",
      "updatedAt": "2026-02-18T10:00:00.000Z"
    }
  ]
}
```

### Test 16: Get All Tasks - Filter by Priority

```bash
TOKEN="your_token"

curl "http://localhost:5000/api/tasks?priority=high" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200):** Only high priority tasks

### Test 17: Get All Tasks - Filter by Completion

```bash
TOKEN="your_token"

curl "http://localhost:5000/api/tasks?completed=false" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200):** Only incomplete tasks

### Test 18: Get All Tasks - Custom Sort

```bash
TOKEN="your_token"

curl "http://localhost:5000/api/tasks?sortBy=-priority" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200):** Tasks sorted by priority descending

### Test 19: Get Single Task

```bash
TOKEN="your_token"
TASK_ID="507f1f77bcf86cd799439012"

curl -X GET http://localhost:5000/api/tasks/$TASK_ID \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200):** Full task details with populated user

### Test 20: Get Single Task - Not Found

```bash
TOKEN="your_token"

curl -X GET http://localhost:5000/api/tasks/999999999999999999999999 \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (404):**
```json
{
  "success": false,
  "message": "Task not found"
}
```

### Test 21: Update Task

```bash
TOKEN="your_token"
TASK_ID="507f1f77bcf86cd799439012"

curl -X PATCH http://localhost:5000/api/tasks/$TASK_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Advanced Task Manager Study",
    "priority": "medium",
    "completed": true
  }'
```

**Expected Response (200):** Updated task

### Test 22: Update Task - Validation Error

```bash
TOKEN="your_token"
TASK_ID="507f1f77bcf86cd799439012"

curl -X PATCH http://localhost:5000/api/tasks/$TASK_ID \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": ""
  }'
```

**Expected Response (400):**
```json
{
  "success": false,
  "message": "Title cannot be empty"
}
```

### Test 23: Toggle Task Completion

```bash
TOKEN="your_token"
TASK_ID="507f1f77bcf86cd799439012"

curl -X PATCH http://localhost:5000/api/tasks/$TASK_ID/toggle \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200):** Task with `completed` toggled

### Test 24: Delete Task

```bash
TOKEN="your_token"
TASK_ID="507f1f77bcf86cd799439012"

curl -X DELETE http://localhost:5000/api/tasks/$TASK_ID \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

### Test 25: Delete Task - Not Found

```bash
TOKEN="your_token"

curl -X DELETE http://localhost:5000/api/tasks/999999999999999999999999 \
  -H "Authorization: Bearer $TOKEN"
```

**Expected Response (404):**
```json
{
  "success": false,
  "message": "Task not found"
}
```

---

## Access Control Tests

### Test 26: User Cannot Access Another's Task

**Setup:**
1. Create two users: Alice and Bob
2. Alice creates a task
3. Bob gets Alice's task ID
4. Bob tries to access/delete it

```bash
# Bob's token
BOB_TOKEN="bob_token"
ALICE_TASK_ID="507f1f77bcf86cd799439012"

curl -X GET http://localhost:5000/api/tasks/$ALICE_TASK_ID \
  -H "Authorization: Bearer $BOB_TOKEN"
```

**Expected Response (403):**
```json
{
  "success": false,
  "message": "Not authorized to access this task"
}
```

### Test 27: User Cannot Delete Another's Task

```bash
BOB_TOKEN="bob_token"
ALICE_TASK_ID="507f1f77bcf86cd799439012"

curl -X DELETE http://localhost:5000/api/tasks/$ALICE_TASK_ID \
  -H "Authorization: Bearer $BOB_TOKEN"
```

**Expected Response (403):**
```json
{
  "success": false,
  "message": "Not authorized to delete this task"
}
```

---

## Security Tests

### Test 28: XSS Prevention

Attempt to inject JavaScript:

```bash
TOKEN="your_token"

curl -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "<script>alert(\"XSS\")</script>",
    "description": "<img src=x onerror=\"alert(1)\">"
  }'
```

**Expected:** Script tags are sanitized, stored safely

### Test 29: NoSQL Injection Prevention

```bash
TOKEN="your_token"

curl -X GET "http://localhost:5000/api/tasks?completed={\"\$ne\":\"false\"}" \
  -H "Authorization: Bearer $TOKEN"
```

**Expected:** Query is sanitized, attack prevented

### Test 30: Health Check

```bash
curl http://localhost:5000/api/health
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Server is running"
}
```

---

## Using Postman

### Setup

1. Open Postman
2. Create new collection "Task Manager API"
3. Add environment variable: `token` (empty initially)

### Test Workflow

1. **Signup Request**
   ```
   POST http://localhost:5000/api/auth/signup
   Body:
   {
     "email": "postman@example.com",
     "password": "PostmanPass123",
     "name": "Postman User"
   }
   ```
   - Tests: Check success, status 201
   - Set variable: `pm.environment.set("token", pm.response.json().token);`

2. **Create Task Request**
   ```
   POST http://localhost:5000/api/tasks
   Header: Authorization: Bearer {{token}}
   Body:
   {
     "title": "Postman Test Task",
     "priority": "high"
   }
   ```
   - Tests: Check success, status 201
   - Set variable: `pm.environment.set("taskId", pm.response.json().task._id);`

3. **Get Task Request**
   ```
   GET http://localhost:5000/api/tasks/{{taskId}}
   Header: Authorization: Bearer {{token}}
   ```

---

## Automated Test Script

Create `test.sh`:

```bash
#!/bin/bash

API="http://localhost:5000/api"

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo "Starting API tests..."

# Test 1: Signup
echo -e "\n${GREEN}Test 1: Signup${NC}"
RESPONSE=$(curl -s -X POST $API/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test'$RANDOM'@example.com",
    "password": "TestPass123",
    "name": "Test User"
  }')

TOKEN=$(echo $RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "Token: $TOKEN"

# Test 2: Create Task
echo -e "\n${GREEN}Test 2: Create Task${NC}"
curl -s -X POST $API/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Task",
    "priority": "high"
  }' | jq '.'

# Test 3: Get Tasks
echo -e "\n${GREEN}Test 3: Get All Tasks${NC}"
curl -s -X GET $API/tasks \
  -H "Authorization: Bearer $TOKEN" | jq '.'

echo -e "\n${GREEN}All tests completed!${NC}"
```

Run with: `bash test.sh`

---

## Performance Testing

### Test Load

Using `ab` (ApacheBench):

```bash
# Test creating 100 requests
ab -n 100 -c 10 -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:5000/api/tasks

# Results show:
# - Time per request
# - Requests per second
# - Connection times
```

---

## Checklist

- [ ] All auth tests pass
- [ ] All task CRUD tests pass
- [ ] Rate limiting works
- [ ] Access control enforced
- [ ] Error messages consistent
- [ ] XSS prevention working
- [ ] NoSQL injection prevented
- [ ] Invalid tokens rejected
- [ ] Missing tokens rejected
- [ ] Ownership verified
- [ ] Task deleted properly
- [ ] Health check responds

---

**Happy Testing!**
