import { HttpInterceptorFn, HttpResponse, HttpErrorResponse } from '@angular/common/http';
import { of, throwError, delay, map } from 'rxjs';

/**
 * Decode base64 credential sent by AuthApiService
 */
function decodeCredential(credential: string): string {
  try {
    return atob(credential);
  } catch {
    return credential;
  }
}

// In-memory storage for mock data
let mockUsers: any[] = [
  {
    id: '1',
    email: 'demo@example.com',
    name: 'Demo User',
    password: 'password123'
  }
];

let mockTasks: any[] = [];

export const mockApiInterceptor: HttpInterceptorFn = (req, next) => {
  const body = req.body as any;

  console.log(`🔄 [INTERCEPTOR] Request to: ${req.url} (${req.method})`);

  // Mock authentication endpoints
  if (req.url.includes('/api/auth/login') && req.method === 'POST') {
    const email = body?.email || '';
    const password = body?.credential ? decodeCredential(body.credential) : (body?.password || '');
    
    console.log(`🔄 [MOCK] Login request: ${email}`);

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log(`❌ [MOCK] Invalid email format: ${email}`);
      return throwError(() => new HttpErrorResponse({
        status: 400,
        statusText: 'Bad Request',
        error: {
          statusCode: 400,
          message: 'Please enter a valid email address',
          success: false,
          data: null,
          timestamp: new Date().toISOString()
        }
      })).pipe(delay(500));
    }

    // Check if user exists
    const user = mockUsers.find(u => u.email === email);
    if (!user) {
      console.log(`❌ [MOCK] User not found: ${email}`);
      return throwError(() => new HttpErrorResponse({
        status: 404,
        statusText: 'Not Found',
        error: {
          statusCode: 404,
          message: 'Email not found. Please check your email or sign up.',
          success: false,
          data: null,
          timestamp: new Date().toISOString()
        }
      })).pipe(delay(500));
    }

    // Check password
    if (user.password !== password) {
      console.log(`❌ [MOCK] Incorrect password for: ${email}`);
      return throwError(() => new HttpErrorResponse({
        status: 401,
        statusText: 'Unauthorized',
        error: {
          statusCode: 401,
          message: 'Incorrect password. Please try again.',
          success: false,
          data: null,
          timestamp: new Date().toISOString()
        }
      })).pipe(delay(500));
    }

    // Login successful
    console.log(`✅ [MOCK] Login successful: ${email}`);
    return of(new HttpResponse({
      status: 200,
      statusText: 'OK',
      body: {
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
      }
    })).pipe(delay(500));
  }

  if (req.url.includes('/api/auth/signup') && req.method === 'POST') {
    const email = body?.email || '';
    const password = body?.credential ? decodeCredential(body.credential) : (body?.password || '');

    console.log(`🔄 [MOCK] Signup request: ${email}`);

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log(`❌ [MOCK] Invalid email format: ${email}`);
      return throwError(() => new HttpErrorResponse({
        status: 400,
        statusText: 'Bad Request',
        error: {
          statusCode: 400,
          message: 'Please enter a valid email address',
          success: false,
          data: null,
          timestamp: new Date().toISOString()
        }
      })).pipe(delay(500));
    }

    // Validate password length
    if (password.length < 6) {
      console.log(`❌ [MOCK] Password too short`);
      return throwError(() => new HttpErrorResponse({
        status: 400,
        statusText: 'Bad Request',
        error: {
          statusCode: 400,
          message: 'Password must be at least 6 characters',
          success: false,
          data: null,
          timestamp: new Date().toISOString()
        }
      })).pipe(delay(500));
    }

    // Check if email already exists
    if (mockUsers.some(u => u.email === email)) {
      console.log(`❌ [MOCK] Email already exists: ${email}`);
      return throwError(() => new HttpErrorResponse({
        status: 409,
        statusText: 'Conflict',
        error: {
          statusCode: 409,
          message: 'Email already registered',
          success: false,
          data: null,
          timestamp: new Date().toISOString()
        }
      })).pipe(delay(500));
    }

    // Create new user
    const newUser = {
      id: Date.now().toString(),
      email: email,
      name: email.split('@')[0],
      password: password
    };

    mockUsers.push(newUser);
    console.log(`✅ [MOCK] Signup successful: ${email}`);

    return of(new HttpResponse({
      status: 201,
      statusText: 'Created',
      body: {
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
      }
    })).pipe(delay(500));
  }

  if (req.url.includes('/api/auth/logout') && req.method === 'POST') {
    console.log(`🔄 [MOCK] Logout request`);
    return of(new HttpResponse({
      status: 200,
      statusText: 'OK',
      body: {
        statusCode: 200,
        message: 'Logout successful',
        success: true,
        data: null,
        timestamp: new Date().toISOString()
      }
    })).pipe(delay(300));
  }

  // Mock task endpoints
  if (req.url.includes('/api/tasks') && req.method === 'GET') {
    return of(new HttpResponse({
      status: 200,
      statusText: 'OK',
      body: {
        statusCode: 200,
        message: 'Tasks fetched successfully',
        success: true,
        data: mockTasks,
        timestamp: new Date().toISOString()
      }
    })).pipe(delay(300));
  }

  if (req.url.includes('/api/tasks') && req.method === 'POST') {
    const taskBody = (req.body || {}) as any;
    const task = { ...taskBody, id: Date.now().toString() };
    mockTasks.push(task);
    return of(new HttpResponse({
      status: 201,
      statusText: 'Created',
      body: {
        statusCode: 201,
        message: 'Task created successfully',
        success: true,
        data: task,
        timestamp: new Date().toISOString()
      }
    })).pipe(delay(300));
  }

  if (req.url.match(/\/api\/tasks\/\d+/) && req.method === 'PUT') {
    return of(new HttpResponse({
      status: 200,
      statusText: 'OK',
      body: {
        statusCode: 200,
        message: 'Task updated successfully',
        success: true,
        data: req.body,
        timestamp: new Date().toISOString()
      }
    })).pipe(delay(300));
  }

  if (req.url.match(/\/api\/tasks\/\d+/) && req.method === 'DELETE') {
    return of(new HttpResponse({
      status: 200,
      statusText: 'OK',
      body: {
        statusCode: 200,
        message: 'Task deleted successfully',
        success: true,
        data: null,
        timestamp: new Date().toISOString()
      }
    })).pipe(delay(300));
  }

  // Mock column endpoints
  if (req.url.includes('/api/columns') && req.method === 'POST') {
    return of(new HttpResponse({
      status: 201,
      statusText: 'Created',
      body: {
        statusCode: 201,
        message: 'Column created successfully',
        success: true,
        data: req.body,
        timestamp: new Date().toISOString()
      }
    })).pipe(delay(300));
  }

  if (req.url.match(/\/api\/columns\/\d+/) && req.method === 'DELETE') {
    return of(new HttpResponse({
      status: 200,
      statusText: 'OK',
      body: {
        statusCode: 200,
        message: 'Column deleted successfully',
        success: true,
        data: null,
        timestamp: new Date().toISOString()
      }
    })).pipe(delay(300));
  }

  // Pass through other requests
  return next(req);
};
