import { Injectable } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * Auth Guard to protect dashboard routes
 * Checks if user is authenticated or in guest mode
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authService = new AuthService();
  const router = new Router();

  // Check if user is authenticated
  if (authService.isAuthenticated()) {
    return true;
  }

  // Check if in guest mode
  const isGuestMode = localStorage.getItem('guestMode') === 'true';
  if (isGuestMode) {
    return true;
  }

  // Not authenticated, redirect to login
  router.navigate(['/login']);
  return false;
};
