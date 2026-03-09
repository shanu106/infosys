import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { AuthApiService } from './auth-api.service';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  email: string = '';
  password: string = '';
  isLoading: boolean = false;
  showPassword: boolean = false;
  isSignUp: boolean = false;
  
  // Error tracking for specific fields
  emailError: string = '';
  passwordError: string = '';
  generalError: string = '';

  constructor(
    private authService: AuthService,
    private authApiService: AuthApiService,
    private router: Router,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    // If already logged in or guest mode, redirect to dashboard
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }
    // Check if guest mode
    const isGuestMode = localStorage.getItem('guestMode');
    if (isGuestMode === 'true') {
      this.router.navigate(['/dashboard']);
    }
  }

  /**
   * Handle login
   */
  login() {
    // Clear previous errors
    this.emailError = '';
    this.passwordError = '';
    this.generalError = '';

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!this.email) {
      this.emailError = 'Email is required';
      this.toastService.error('Please enter your email');
      return;
    }
    if (!emailRegex.test(this.email)) {
      this.emailError = 'Please enter a valid email address';
      this.toastService.error('Invalid email format');
      return;
    }

    // Validate password
    if (!this.password) {
      this.passwordError = 'Password is required';
      this.toastService.error('Please enter your password');
      return;
    }

    this.isLoading = true;
    
    this.authApiService.login(this.email, this.password).subscribe({
      next: (response) => {
        if (response.statusCode === 200 && response.success) {
          this.toastService.success(`✓ ${response.message} (Status: ${response.statusCode})`);
          
          // Save user to auth service
          if (response.data) {
            this.authService.setCurrentUser({
              id: response.data.id,
              email: response.data.email,
              name: response.data.name
            });
            localStorage.setItem('authToken', response.data.token);
          }
          
          this.router.navigate(['/dashboard']);
        }
        this.isLoading = false;
      },
      error: (error) => {
        const errorBody = error.error;
        if (errorBody?.message) {
          if (errorBody.message.toLowerCase().includes('email')) {
            this.emailError = errorBody.message;
          } else if (errorBody.message.toLowerCase().includes('password')) {
            this.passwordError = errorBody.message;
          } else {
            this.generalError = errorBody.message;
          }
          this.toastService.error(errorBody.message);
        } else {
          this.generalError = 'Login failed. Please try again.';
          this.toastService.error('Login failed. Please try again.');
        }
        this.isLoading = false;
      }
    });
  }

  /**
   * Handle signup
   */
  signup() {
    if (!this.email || !this.password) {
      this.toastService.error('Please enter both email and password');
      return;
    }

    this.isLoading = true;
    
    this.authApiService.signup(this.email, this.password).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.success(`✓ ${response.message} (Status: ${response.statusCode})`);
          
          // Save user to auth service
          if (response.data) {
            this.authService.setCurrentUser({
              id: response.data.id,
              email: response.data.email,
              name: response.data.name
            });
            localStorage.setItem('authToken', response.data.token);
          }
          
          this.router.navigate(['/dashboard']);
        }
        this.isLoading = false;
      },
      error: (error) => {
        const errorBody = error.error;
        if (errorBody?.message) {
          this.toastService.error(errorBody.message);
        } else {
          this.toastService.error('Signup failed. Please try again.');
        }
        this.isLoading = false;
      }
    });
  }

  /**
   * Continue as guest
   */
  continueAsGuest() {
    // Set guest mode flag
    localStorage.setItem('guestMode', 'true');
    this.toastService.success('Welcome! You are in Guest Mode.');
    this.router.navigate(['/dashboard']);
  }

  /**
   * Toggle between login and signup forms
   */
  toggleMode() {
    this.isSignUp = !this.isSignUp;
    this.email = '';
    this.password = '';
    this.showPassword = false;
    
    // Clear errors
    this.emailError = '';
    this.passwordError = '';
    this.generalError = '';
  }

  /**
   * Toggle password visibility
   */
  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  /**
   * Handle form submission
   */
  onSubmit(event: Event) {
    event.preventDefault();
    console.log('📝 [FORM] Form submitted - event:', event);
    console.log('📝 [FORM] isSignUp:', this.isSignUp);
    console.log('📝 [FORM] email:', this.email);
    console.log('📝 [FORM] password:', this.password);
    
    if (this.isSignUp) {
      console.log('📝 [FORM] Calling signup()');
      this.signup();
    } else {
      console.log('📝 [FORM] Calling login()');
      this.login();
    }
  }
}
