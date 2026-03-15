const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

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

// Store columns in memory
let columns = [
  { id: 'todo', title: 'To Do' },
  { id: 'inprogress', title: 'In Progress' },
  { id: 'done', title: 'Done' }
];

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

// Profile Update Endpoint
app.put('/api/auth/profile/:id', (req, res) => {
  const { id } = req.params;
  const { name, avatar, credential, currentCredential } = req.body;
  console.log(`[PROFILE UPDATE] User ID: ${id}`);

  const user = users.find(u => u.id === id);
  if (!user) {
    return res.status(404).json({
      statusCode: 404,
      message: 'User not found',
      success: false,
      data: null,
      timestamp: new Date().toISOString()
    });
  }

  // Update password if provided
  if (credential && currentCredential) {
    const currentPassword = Buffer.from(currentCredential, 'base64').toString('utf-8');
    const newPassword = Buffer.from(credential, 'base64').toString('utf-8');

    if (user.password !== currentPassword) {
      return res.status(400).json({
        statusCode: 400,
        message: 'Current password is incorrect',
        success: false,
        data: null,
        timestamp: new Date().toISOString()
      });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({
        statusCode: 400,
        message: 'New password must be at least 6 characters',
        success: false,
        data: null,
        timestamp: new Date().toISOString()
      });
    }
    user.password = newPassword;
  }

  // Update name if provided
  if (name !== undefined) {
    user.name = name;
  }

  // Update avatar if provided
  if (avatar !== undefined) {
    user.avatar = avatar;
  }

  console.log(`[PROFILE UPDATE] Success for user: ${user.email}`);
  res.status(200).json({
    statusCode: 200,
    message: 'Profile updated successfully',
    success: true,
    data: {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar || null,
      token: `token_${Date.now()}`
    },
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
  let taskIndex = tasks.findIndex(t => t.id === id);
  
  if (taskIndex === -1) {
    // Task not found in memory — upsert it so localStorage-based tasks still work
    const newTask = { ...req.body, id };
    tasks.push(newTask);
    console.log(`[UPSERT TASK] ${id} (created)`);
    return res.status(200).json({
      statusCode: 200,
      message: 'Task updated successfully',
      success: true,
      data: newTask,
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
app.get('/api/columns', (req, res) => {
  console.log('[GET COLUMNS]');
  res.status(200).json({
    statusCode: 200,
    message: 'Columns fetched successfully',
    success: true,
    data: columns,
    timestamp: new Date().toISOString()
  });
});

app.post('/api/columns', (req, res) => {
  const { id, title } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({
      statusCode: 400,
      message: 'Column title is required',
      success: false,
      data: null,
      timestamp: new Date().toISOString()
    });
  }

  const column = { id: id || Date.now().toString(), title: title.trim() };
  columns.push(column);
  console.log(`[CREATE COLUMN] ${column.title}`);
  res.status(201).json({
    statusCode: 201,
    message: 'Column created successfully',
    success: true,
    data: column,
    timestamp: new Date().toISOString()
  });
});

app.put('/api/columns/:id', (req, res) => {
  const { id } = req.params;
  const { title } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({
      statusCode: 400,
      message: 'Column title is required',
      success: false,
      data: null,
      timestamp: new Date().toISOString()
    });
  }

  const colIndex = columns.findIndex(c => c.id === id);
  if (colIndex === -1) {
    return res.status(404).json({
      statusCode: 404,
      message: 'Column not found',
      success: false,
      data: null,
      timestamp: new Date().toISOString()
    });
  }

  columns[colIndex].title = title.trim();
  console.log(`[UPDATE COLUMN] ${id}`);
  res.status(200).json({
    statusCode: 200,
    message: 'Column updated successfully',
    success: true,
    data: columns[colIndex],
    timestamp: new Date().toISOString()
  });
});

app.delete('/api/columns/:id', (req, res) => {
  const { id } = req.params;
  const colIndex = columns.findIndex(c => c.id === id);
  if (colIndex !== -1) {
    columns.splice(colIndex, 1);
  }
  console.log(`[DELETE COLUMN] ${id}`);
  res.status(200).json({
    statusCode: 200,
    message: 'Column deleted successfully',
    success: true,
    data: { id },
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Mock Backend Server running on http://localhost:${PORT}\n`);
  console.log('Available endpoints:');
  console.log('  POST   /api/auth/login');
  console.log('  POST   /api/auth/signup');
  console.log('  POST   /api/auth/logout');
  console.log('  PUT    /api/auth/profile/:id');
  console.log('  GET    /api/tasks');
  console.log('  POST   /api/tasks');
  console.log('  PUT    /api/tasks/:id');
  console.log('  DELETE /api/tasks/:id');
  console.log('  GET    /api/columns');
  console.log('  POST   /api/columns');
  console.log('  PUT    /api/columns/:id');
  console.log('  DELETE /api/columns/:id\n');
});
