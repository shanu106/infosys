import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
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

  constructor(
    private authService: AuthService,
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
    if (!this.email || !this.password) {
      this.toastService.error('Please enter both email and password');
      return;
    }

    this.isLoading = true;
    
    // Simulate async operation
    setTimeout(() => {
      const result = this.authService.login(this.email, this.password);
      
      if (result.success) {
        this.toastService.success('Login successful! Welcome back!');
        this.router.navigate(['/dashboard']);
      } else {
        this.toastService.error(result.message);
      }
      
      this.isLoading = false;
    }, 500);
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
    
    // Simulate async operation
    setTimeout(() => {
      const result = this.authService.signup(this.email, this.password);
      
      if (result.success) {
        this.toastService.success('Account created successfully! You are now logged in.');
        this.router.navigate(['/dashboard']);
      } else {
        this.toastService.error(result.message);
      }
      
      this.isLoading = false;
    }, 500);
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
    if (this.isSignUp) {
      this.signup();
    } else {
      this.login();
    }
  }
}
