# Backend Server Setup

To see HTTP requests in the Network tab, you need to run the mock backend server.

## Quick Setup

### 1. Install Backend Dependencies
```bash
npm install express cors
```

### 2. Run Backend Server in a New Terminal
```bash
node server.js
```

You should see:
```
🚀 Mock Backend Server running on http://localhost:3000

Available endpoints:
  POST   /api/auth/login
  POST   /api/auth/signup
  POST   /api/auth/logout
  GET    /api/tasks
  POST   /api/tasks
  PUT    /api/tasks/:id
  DELETE /api/tasks/:id
  POST   /api/columns
  DELETE /api/columns/:id
```

### 3. Run Angular Frontend in Another Terminal
```bash
npm start
```

The app will be available at: `http://localhost:4200`

## What You'll See

✅ **Network Tab**: All login, signup, task creation, and other activities will show as HTTP requests with proper status codes:
- 200 OK - Successful requests
- 201 Created - New resource created
- 400 Bad Request - Validation errors
- 401 Unauthorized - Auth errors
- 409 Conflict - Duplicate email
- 404 Not Found - Resource not found

## How to Test

1. Open Chrome DevTools (F12)
2. Go to the **Network** tab
3. Fill the login form and submit
4. You'll see HTTP requests appear with status codes and response data

### Demo Credentials
- **Email**: demo@example.com
- **Password**: password123

Or sign up with a new account!

## Troubleshooting

### Backend not running?
- Make sure you ran `npm install express cors` first
- Check if port 3000 is already in use
- Try: `node server.js` in the project root directory

### Still not seeing requests in Network tab?
- Check browser console for errors (F12 > Console)
- Make sure both frontend (port 4200) and backend (port 3000) are running
- Hard refresh the page (Ctrl+Shift+R)
- Check Network tab filter (make sure "All" is selected)
