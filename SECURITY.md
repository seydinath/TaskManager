# Security & Architecture Documentation

## Table of Contents
1. [Authorization & Authentication](#authorization--authentication)
2. [Security Practices](#security-practices)
3. [Error Handling](#error-handling)
4. [Database Schema](#database-schema)
5. [Architecture Patterns](#architecture-patterns)
6. [Best Practices Implementation](#best-practices-implementation)

---

## Authorization & Authentication

### JWT (JSON Web Tokens)

**How it works:**
1. User provides credentials (email + password)
2. Server verifies credentials and generates JWT
3. Token is stored in HTTP-only secure cookie
4. Token also returned in response for client-side storage
5. Client includes token in Authorization header for subsequent requests

**Token Structure:**
```
Header: { alg: "HS256", typ: "JWT" }
Payload: { id: userId, iat: issuedAt, exp: expiresAt }
Signature: HMACSHA256(base64(header) + "." + base64(payload), secret)
```

**Security Features:**
- Secret key is stored in `.env` (never in code)
- Tokens expire after 7 days (configurable)
- Tokens stored in HTTP-only cookies (immune to XSS)
- Tokens verified on every protected request
- Invalid/expired tokens immediately rejected

### Google OAuth 2.0

**Integration Flow:**
1. User clicks "Login with Google"
2. Redirected to Google login page
3. User authenticates with Google
4. Google redirects back to callback URL with authorization code
5. Server exchanges code for user profile info
6. User auto-created if first time, or matched by `googleId`
7. JWT generated and returned to client

**Security:**
- Uses Passport.js strategy pattern
- Prevents account takeover through multiple auth methods
- Google's authentication handled by trusted provider
- No password stored for OAuth users

**Code Reference:** [src/config/passport.js](src/config/passport.js)

---

## Security Practices

### 1. Input Sanitization

**NoSQL Injection Prevention:**
```javascript
// express-mongo-sanitize removes $ and . from inputs
app.use(mongoSanitize());

// Example: { "$ne": "" } becomes { "ne": "" }
// Prevents: db.users.find({ email: { $ne: "" } })
```

**XSS Prevention:**
```javascript
// xss-clean sanitizes user inputs
app.use(xss());

// Example: "<script>alert('xss')</script>" 
// Becomes: "&lt;script&gt;alert('xss')&lt;/script&gt;"
```

### 2. HTTP Security Headers (Helmet.js)

```javascript
app.use(helmet());
```

Headers set by Helmet:
- `Content-Security-Policy` - Prevents inline scripts
- `X-Frame-Options: DENY` - Prevents clickjacking
- `X-Content-Type-Options: nosniff` - Prevents MIME smiffing
- `Strict-Transport-Security` - Forces HTTPS
- `X-XSS-Protection` - Browser XSS filter
- `Referrer-Policy` - Controls referrer headers

### 3. Password Security

**Hashing with bcryptjs:**
```javascript
// Pre-save hook in User model
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});
```

**Password Comparison:**
```javascript
const isMatch = await bcrypt.compare(enteredPassword, this.password);
```

**Security Features:**
- 10 salt rounds (strong hashing)
- Passwords never returned in API responses
- Password field excluded by default (`select: false`)
- Passwords only selected when needed for comparison

### 4. Rate Limiting

**Login Endpoint:**
```javascript
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  message: 'Too many login attempts. Please try again later.'
});

router.post('/login', loginLimiter, authController.login);
```

**Signup Endpoint:**
```javascript
const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 signups per hour
  message: 'Too many signup attempts. Please try again later.'
});

router.post('/signup', signupLimiter, authController.signup);
```

**Protection:**
- Prevents brute force attacks
- Mitigates account enumeration
- Configured per IP address by default

### 5. Access Control

**Ownership Verification:**
```javascript
// In task controller
if (task.user.toString() !== req.user.id.toString()) {
  return next(new AppError('Not authorized', 403));
}
```

**Pattern:**
- Every task has a `user` reference
- Task routes check that requesting user owns the task
- Prevents users from accessing/modifying others' tasks

### 6. Cookie Security

**Secure Token Cookies:**
```javascript
const cookieOptions = {
  expires: new Date(Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000),
  httpOnly: true,        // Cannot be accessed by JavaScript
  secure: process.env.NODE_ENV === 'production', // HTTPS only in production
  sameSite: 'strict'     // Not sent cross-site
};

res.cookie('token', token, cookieOptions);
```

**Flags Explanation:**
- `httpOnly: true` - Prevents XSS attacks
- `secure: true` - Transmitted only over HTTPS
- `sameSite: 'strict'` - Prevents CSRF attacks

---

## Error Handling

### Custom AppError Class

```javascript
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}
```

**Usage:**
```javascript
return next(new AppError('User not found', 404));
```

### AsyncWrapper (catchAsync)

```javascript
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
```

**Benefits:**
- Catches all async errors automatically
- Prevents unhandled promise rejections
- Routes don't need try-catch blocks

**Usage:**
```javascript
exports.login = catchAsync(async (req, res, next) => {
  // All errors automatically caught and passed to middleware
  const user = await User.findOne({ email });
});
```

### Centralized Error Middleware

```javascript
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;

  // Handle specific error types
  if (err.code === 11000) { // Duplicate key
    err.message = 'Duplicate field value';
  }
  
  if (err.name === 'ValidationError') { // Mongoose validation
    err.message = Object.values(err.errors).map(val => val.message).join(', ');
  }
  
  if (err.name === 'JsonWebTokenError') { // JWT errors
    err.message = 'Invalid token';
  }

  res.status(err.statusCode).json({
    success: false,
    message: err.message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};
```

**Error Handling Flow:**
1. Error occurs in async route
2. `catchAsync` catches it
3. Error passed to next middleware
4. `errorHandler` middleware processes it
5. Consistent JSON response sent to client

---

## Database Schema

### User Schema

```javascript
{
  email: String (required, unique, lowercase),
  password: String (hashed),
  name: String (trimmed),
  googleId: String (unique, sparse),
  photo: String,
  authProvider: String (enum: ['local', 'google']),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- Unique on `email`
- Unique on `googleId` (sparse for NULL values)

**Pre-hooks:**
- Hash password before saving
- Never store plaintext passwords

### Task Schema

```javascript
{
  title: String (required, max: 100),
  description: String (max: 500),
  completed: Boolean (default: false),
  priority: String (enum: ['low', 'medium', 'high']),
  dueDate: Date (optional),
  user: ObjectId (reference to User, required),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes:**
- Compound index on `user` and `createdAt` for fast queries

**Relationships:**
- Each task must have a user (foreign key)
- Automatically populate user info with `.populate()`

---

## Architecture Patterns

### MVC (Model-View-Controller)

- **Models** (`src/models/`) - Database schemas and methods
- **Controllers** (`src/controllers/`) - Business logic
- **Views** - Not applicable (REST API returns JSON)
- **Routes** (`src/routes/`) - URL endpoints

### Middleware Chain

```
Request 
  → Security Middleware (Helmet, sanitization, rate limit)
  → Body Parser
  → Route Handler
  → Verification Middleware (verifyToken if needed)
  → Controller Logic
  → Response
  → Error Middleware (if error)
  → Client
```

### Separation of Concerns

```
app.js              - Express setup, middleware
controller.js       - Business logic
model.js            - Data schema and validation
routes.js           - URL mappings
middleware.js       - Cross-cutting concerns
utils/              - Reusable utilities
config/             - Configuration
```

---

## Best Practices Implementation

### 1. Environment Configuration

```javascript
// Never hardcode secrets
require('dotenv').config();

const secret = process.env.JWT_SECRET; // [CHECK] Good
// const secret = 'hardcoded'; // [BAD] Bad
```

### 2. Validation at Multiple Layers

```javascript
// Routes: Parameter validation
validateEmail(email);

// Schema: Database-level validation
email: { type: String, required: true, match: [...] }

// Middleware: Input sanitization
mongoSanitize(); // NoSQL injection
xss(); // XSS attacks
```

### 3. Consistent Response Format

```javascript
// Success
{ success: true, data: {...} }

// Error
{ success: false, message: "error description" }
```

### 4. Comprehensive Error Messages

**Development:**
```json
{
  "success": false,
  "message": "User not found",
  "stack": "Error: User not found\n  at authController.js:45"
}
```

**Production:**
```json
{
  "success": false,
  "message": "User not found"
}
```

### 5. Security Headers

```javascript
// Helmet sets:
app.use(helmet());

// Prevents:
// - Clickjacking
// - MIME sniffing
// - XSS attacks
// - Man-in-the-middle attacks
```

### 6. Ownership Verification

```javascript
// [CHECK] Good - Verify ownership
if (task.user !== req.user.id) {
  throw new AppError('Not authorized', 403);
}

// [BAD] Bad - No verification
Task.findByIdAndDelete(id);
```

### 7. Field Selection

```javascript
// [CHECK] Good - Don't return sensitive data
select: false // excludes from queries
.select('+password') // explicitly include when needed

// [BAD] Bad - Returns password in all responses
// No select: false
```

---

## Security Checklist

### Before Going to Production

- [ ] Change `JWT_SECRET` to strong random key (32+ chars)
- [ ] Enable HTTPS/SSL certificates
- [ ] Set `JWT_COOKIE_SECURE=true`
- [ ] Set `NODE_ENV=production`
- [ ] Use managed MongoDB (Atlas, Compose, etc.)
- [ ] Implement CORS properly
- [ ] Review rate limiting settings
- [ ] Add logging/monitoring
- [ ] Set up database backups
- [ ] Enable database authentication
- [ ] Implement API versioning for future changes
- [ ] Add request validation/sanitization logging
- [ ] Set up security scanning

### Ongoing Security

- [ ] Keep dependencies updated
- [ ] Monitor for security vulnerabilities (`npm audit`)
- [ ] Regular security audits
- [ ] User access logs
- [ ] Failed authentication attempts logging
- [ ] Rate limit monitoring

---

## References

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [MongoDB Security](https://docs.mongodb.com/manual/security/)
- [Passport.js Documentation](http://www.passportjs.org/)

---

## Common Issues & Solutions

### "Password exposed in logs"
- Don't use `console.log(user)` where user contains password
- Use `.select('+password')` only when needed

### "Token stored in localStorage"
- XSS attacks can steal tokens
- HTTP-only cookies are safer
- If using localStorage, implement CSP headers

### "User accessing another user's tasks"
- Always verify ownership: `task.user === req.user.id`
- Never trust client-provided user ID
- Always use authenticated user from token

### "Rate limiting not working"
- Ensure trust proxy is set: `app.set('trust proxy', 1)`
- Check `X-Forwarded-For` header in production
- Clear rate limit store on restart (in-memory)

---

**Questions? See README.md for full API documentation.**
