const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Store users in memory (for demo)
let users = [
  {
    id: '1',
    email: 'demo@example.com',
    name: 'Demo User',
    password: 'password123'
  }
];

// Store tasks in memory
let tasks = [];

// Authentication Endpoints
app.post('/api/auth/login', (req, res) => {
  const { email, credential } = req.body;
  const password = Buffer.from(credential || '', 'base64').toString('utf-8');
  console.log(`[LOGIN] Email: ${email}`);

  const user = users.find(u => u.email === email);

  if (!user) {
    console.log(`[LOGIN] User not found: ${email}`);
    return res.status(401).json({
      statusCode: 401,
      message: 'Email not found. Please check your email or sign up.',
      success: false,
      data: null,
      timestamp: new Date().toISOString()
    });
  }

  if (user.password !== password) {
    console.log(`[LOGIN] Incorrect password for: ${email}`);
    return res.status(401).json({
      statusCode: 401,
      message: 'Incorrect password. Please try again.',
      success: false,
      data: null,
      timestamp: new Date().toISOString()
    });
  }

  console.log(`[LOGIN] Success: ${email}`);
  res.status(200).json({
    statusCode: 200,
    message: 'Login successful',
    success: true,
    data: {
      id: user.id,
      email: user.email,
      name: user.name,
      token: `token_${Date.now()}`
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/auth/signup', (req, res) => {
  const { email, credential } = req.body;
  const password = Buffer.from(credential || '', 'base64').toString('utf-8');
  console.log(`[SIGNUP] Email: ${email}`);

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    console.log(`[SIGNUP] Invalid email format: ${email}`);
    return res.status(400).json({
      statusCode: 400,
      message: 'Please enter a valid email address',
      success: false,
      data: null,
      timestamp: new Date().toISOString()
    });
  }

  // Validate password length
  if (password.length < 6) {
    console.log(`[SIGNUP] Password too short for: ${email}`);
    return res.status(400).json({
      statusCode: 400,
      message: 'Password must be at least 6 characters',
      success: false,
      data: null,
      timestamp: new Date().toISOString()
    });
  }

  // Check if user already exists
  if (users.some(u => u.email === email)) {
    console.log(`[SIGNUP] Email already exists: ${email}`);
    return res.status(409).json({
      statusCode: 409,
      message: 'Email already registered',
      success: false,
      data: null,
      timestamp: new Date().toISOString()
    });
  }

  // Create new user
  const newUser = {
    id: Date.now().toString(),
    email: email,
    name: email.split('@')[0],
    password: password
  };

  users.push(newUser);
  console.log(`[SIGNUP] User created: ${email}`);

  res.status(201).json({
    statusCode: 201,
    message: 'Account created successfully',
    success: true,
    data: {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
      token: `token_${Date.now()}`
    },
    timestamp: new Date().toISOString()
  });
});

app.post('/api/auth/logout', (req, res) => {
  console.log('[LOGOUT] User logged out');
  res.status(200).json({
    statusCode: 200,
    message: 'Logout successful',
    success: true,
    data: null,
    timestamp: new Date().toISOString()
  });
});

// Task Endpoints
app.get('/api/tasks', (req, res) => {
  console.log('[GET TASKS]');
  res.status(200).json({
    statusCode: 200,
    message: 'Tasks fetched successfully',
    success: true,
    data: tasks,
    timestamp: new Date().toISOString()
  });
});

app.post('/api/tasks', (req, res) => {
  const task = req.body;
  task.id = Date.now().toString();
  tasks.push(task);
  console.log(`[CREATE TASK] ${task.id}`);
  res.status(201).json({
    statusCode: 201,
    message: 'Task created successfully',
    success: true,
    data: task,
    timestamp: new Date().toISOString()
  });
});

app.put('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const taskIndex = tasks.findIndex(t => t.id === id);
  
  if (taskIndex === -1) {
    return res.status(404).json({
      statusCode: 404,
      message: 'Task not found',
      success: false,
      data: null,
      timestamp: new Date().toISOString()
    });
  }

  tasks[taskIndex] = { ...tasks[taskIndex], ...req.body };
  console.log(`[UPDATE TASK] ${id}`);
  res.status(200).json({
    statusCode: 200,
    message: 'Task updated successfully',
    success: true,
    data: tasks[taskIndex],
    timestamp: new Date().toISOString()
  });
});

app.delete('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  const taskIndex = tasks.findIndex(t => t.id === id);
  
  if (taskIndex === -1) {
    return res.status(404).json({
      statusCode: 404,
      message: 'Task not found',
      success: false,
      data: null,
      timestamp: new Date().toISOString()
    });
  }

  tasks.splice(taskIndex, 1);
  console.log(`[DELETE TASK] ${id}`);
  res.status(200).json({
    statusCode: 200,
    message: 'Task deleted successfully',
    success: true,
    data: null,
    timestamp: new Date().toISOString()
  });
});

// Column Endpoints
app.post('/api/columns', (req, res) => {
  const column = req.body;
  column.id = Date.now().toString();
  console.log(`[CREATE COLUMN] ${column.name}`);
  res.status(201).json({
    statusCode: 201,
    message: 'Column created successfully',
    success: true,
    data: column,
    timestamp: new Date().toISOString()
  });
});

app.delete('/api/columns/:id', (req, res) => {
  const { id } = req.params;
  console.log(`[DELETE COLUMN] ${id}`);
  res.status(200).json({
    statusCode: 200,
    message: 'Column deleted successfully',
    success: true,
    data: null,
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Mock Backend Server running on http://localhost:${PORT}\n`);
  console.log('Available endpoints:');
  console.log('  POST   /api/auth/login');
  console.log('  POST   /api/auth/signup');
  console.log('  POST   /api/auth/logout');
  console.log('  GET    /api/tasks');
  console.log('  POST   /api/tasks');
  console.log('  PUT    /api/tasks/:id');
  console.log('  DELETE /api/tasks/:id');
  console.log('  POST   /api/columns');
  console.log('  DELETE /api/columns/:id\n');
});
