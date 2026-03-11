import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string; // emoji or base64 image data URL
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor() {
    this.initializeDemoUser();
    this.loadUserFromLocalStorage();
  }

  /**
   * Initialize demo user for testing
   */
  private initializeDemoUser() {
    const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if demo user already exists
    const demoExists = existingUsers.some((u: any) => u.email === 'demo@example.com');
    
    if (!demoExists) {
      existingUsers.push({
        id: '1',
        email: 'demo@example.com',
        name: 'Demo User',
        password: 'password123'
      });
      localStorage.setItem('users', JSON.stringify(existingUsers));
    }
  }

  /**
   * Load user from localStorage if exists
   */
  private loadUserFromLocalStorage() {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        this.currentUserSubject.next(user);
        this.isAuthenticatedSubject.next(true);
      } catch (error) {
        console.error('Error loading user from localStorage:', error);
      }
    }
  }

  /**
   * Sign up with email and password
   */
  signup(email: string, password: string): { success: boolean; message: string } {
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { success: false, message: 'Please enter a valid email address' };
    }

    // Validate password length
    if (password.length < 6) {
      return { success: false, message: 'Password must be at least 6 characters' };
    }

    // Check if user already exists
    const existingUsers = JSON.parse(localStorage.getItem('users') || '[]');
    if (existingUsers.some((u: any) => u.email === email)) {
      return { success: false, message: 'Email already registered' };
    }

    // Create new user
    const newUser: User = {
      id: Date.now().toString(),
      email: email,
      name: email.split('@')[0] // Use email prefix as name
    };

    // Save user credentials (for demo purposes only - in production, use backend)
    const userCredentials = {
      ...newUser,
      password: password // Warning: Never store plain passwords in real app!
    };

    existingUsers.push(userCredentials);
    localStorage.setItem('users', JSON.stringify(existingUsers));

    // Sign in the user
    this.currentUserSubject.next(newUser);
    this.isAuthenticatedSubject.next(true);
    localStorage.setItem('user', JSON.stringify(newUser));

    return { success: true, message: 'Account created successfully' };
  }

  /**
   * Login with email and password
   */
  login(email: string, password: string): { success: boolean; message: string } {
    // Validate inputs
    if (!email || !password) {
      return { success: false, message: 'Email and password are required' };
    }

    // Find user
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find((u: any) => u.email === email && u.password === password);

    if (!user) {
      return { success: false, message: 'Invalid email or password' };
    }

    // Create user object without password
    const authenticatedUser: User = {
      id: user.id,
      email: user.email,
      name: user.name
    };

    // Update current user
    this.currentUserSubject.next(authenticatedUser);
    this.isAuthenticatedSubject.next(true);
    localStorage.setItem('user', JSON.stringify(authenticatedUser));

    return { success: true, message: 'Logged in successfully' };
  }

  /**
   * Logout the current user
   */
  logout(): void {
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
    localStorage.removeItem('user');
  }

  /**
   * Get current user
   */
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Set current user
   */
  setCurrentUser(user: User): void {
    this.currentUserSubject.next(user);
    this.isAuthenticatedSubject.next(true);
    localStorage.setItem('user', JSON.stringify(user));
  }

  /**
   * Update user profile
   */
  updateProfile(updates: Partial<User>): void {
    const current = this.currentUserSubject.value;
    if (current) {
      const updated = { ...current, ...updates };
      this.currentUserSubject.next(updated);
      localStorage.setItem('user', JSON.stringify(updated));

      // Also update in the users list
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const idx = users.findIndex((u: any) => u.id === current.id);
      if (idx !== -1) {
        users[idx] = { ...users[idx], ...updates };
        localStorage.setItem('users', JSON.stringify(users));
      }
    }
  }

  /**
   * Update password
   */
  updatePassword(currentPassword: string, newPassword: string): { success: boolean; message: string } {
    const current = this.currentUserSubject.value;
    if (!current) return { success: false, message: 'Not logged in' };

    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find((u: any) => u.id === current.id);
    if (!user) return { success: false, message: 'User not found' };

    if (user.password !== currentPassword) {
      return { success: false, message: 'Current password is incorrect' };
    }
    if (newPassword.length < 6) {
      return { success: false, message: 'New password must be at least 6 characters' };
    }

    user.password = newPassword;
    localStorage.setItem('users', JSON.stringify(users));
    return { success: true, message: 'Password updated successfully' };
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return this.isAuthenticatedSubject.value;
  }
}

