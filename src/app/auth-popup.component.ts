import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-auth-popup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth-popup.component.html',
  styleUrls: ['./auth-popup.component.css']
})
export class AuthPopupComponent {
  @Output() close = new EventEmitter<void>();

  isLoginMode = true; // true for login, false for signup
  email = '';
  password = '';
  confirmPassword = '';
  errorMessage = '';
  successMessage = '';
  isLoading = false;

  constructor(private authService: AuthService) {}

  /**
   * Toggle between login and signup modes
   */
  toggleMode() {
    this.isLoginMode = !this.isLoginMode;
    this.resetForm();
  }

  /**
   * Handle login submission
   */
  login() {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.email.trim() || !this.password.trim()) {
      this.errorMessage = 'Email and password are required';
      return;
    }

    this.isLoading = true;
    setTimeout(() => {
      const result = this.authService.login(this.email, this.password);
      this.isLoading = false;

      if (result.success) {
        this.successMessage = result.message;
        setTimeout(() => this.closePopup(), 1500);
      } else {
        this.errorMessage = result.message;
      }
    }, 500);
  }

  /**
   * Handle signup submission
   */
  signup() {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.email.trim() || !this.password.trim() || !this.confirmPassword.trim()) {
      this.errorMessage = 'All fields are required';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match';
      return;
    }

    this.isLoading = true;
    setTimeout(() => {
      const result = this.authService.signup(this.email, this.password);
      this.isLoading = false;

      if (result.success) {
        this.successMessage = result.message;
        setTimeout(() => this.closePopup(), 1500);
      } else {
        this.errorMessage = result.message;
      }
    }, 500);
  }

  /**
   * Handle form submission
   */
  handleSubmit(event: Event) {
    event.preventDefault();
    if (this.isLoginMode) {
      this.login();
    } else {
      this.signup();
    }
  }

  /**
   * Close the popup
   */
  closePopup() {
    this.resetForm();
    this.close.emit();
  }

  /**
   * Reset form fields
   */
  private resetForm() {
    this.email = '';
    this.password = '';
    this.confirmPassword = '';
    this.errorMessage = '';
    this.successMessage = '';
  }
}
