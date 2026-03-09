import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Only intercept auth API calls
  if (!req.url.includes('/api/auth/')) {
    return next(req);
  }

  const body = req.body as any;
  const email = body?.email;
  const password = body?.password;

  // Handle login
  if (req.url.includes('/login') && req.method === 'POST') {
    return of(handleLogin(email, password));
  }

  // Handle signup
  if (req.url.includes('/signup') && req.method === 'POST') {
    return of(handleSignup(email, password));
  }

  // Handle logout
  if (req.url.includes('/logout') && req.method === 'POST') {
    return of(
      new HttpResponse({
        status: 200,
        statusText: 'OK',
        body: {
          statusCode: 200,
          message: 'Logout successful',
          success: true,
          data: null,
          timestamp: new Date().toISOString()
        }
      })
    );
  }

  return next(req);
};

function handleLogin(email: string, password: string): HttpResponse<any> {
  // Validate credentials against stored users
  const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
  const user = existingUsers.find((u: any) => u.email === email);

  // Check if email exists
  if (!user) {
    return new HttpResponse({
      status: 401,
      statusText: 'Unauthorized',
      body: {
        statusCode: 401,
        message: 'Email not found. Please check your email or sign up.',
        errorType: 'email_not_found',
        success: false,
        data: null,
        timestamp: new Date().toISOString()
      }
    });
  }

  // Check if password is correct
  if (user.password !== password) {
    return new HttpResponse({
      status: 401,
      statusText: 'Unauthorized',
      body: {
        statusCode: 401,
        message: 'Incorrect password. Please try again.',
        errorType: 'incorrect_password',
        success: false,
        data: null,
        timestamp: new Date().toISOString()
      }
    });
  }

  // Return successful login response
  return new HttpResponse({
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
  });
}

function handleSignup(email: string, password: string): HttpResponse<any> {
  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return new HttpResponse({
      status: 400,
      statusText: 'Bad Request',
      body: {
        statusCode: 400,
        message: 'Please enter a valid email address',
        success: false,
        data: null,
        timestamp: new Date().toISOString()
      }
    });
  }

  // Validate password length
  if (password.length < 6) {
    return new HttpResponse({
      status: 400,
      statusText: 'Bad Request',
      body: {
        statusCode: 400,
        message: 'Password must be at least 6 characters',
        success: false,
        data: null,
        timestamp: new Date().toISOString()
      }
    });
  }

  // Check if user already exists
  const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
  if (existingUsers.some((u: any) => u.email === email)) {
    return new HttpResponse({
      status: 409,
      statusText: 'Conflict',
      body: {
        statusCode: 409,
        message: 'Email already registered',
        success: false,
        data: null,
        timestamp: new Date().toISOString()
      }
    });
  }

  // Create new user
  const newUser = {
    id: Date.now().toString(),
    email: email,
    name: email.split('@')[0],
    password: password
  };

  existingUsers.push(newUser);
  localStorage.setItem('users', JSON.stringify(existingUsers));

  return new HttpResponse({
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
  });
}
