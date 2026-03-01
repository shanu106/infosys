import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toastsSubject = new BehaviorSubject<Toast[]>([]);
  public toasts$ = this.toastsSubject.asObservable();
  private toastId = 0;

  constructor(private ngZone: NgZone) {}

  /**
   * Show a toast notification
   * @param message - The message to display
   * @param type - Toast type (success, error, info)
   * @param duration - Duration in milliseconds (default 2000ms = 2 seconds)
   */
  showToast(message: string, type: 'success' | 'error' | 'info' = 'success', duration: number = 2000): void {
    const toastId = this.toastId++;
    const toast: Toast = {
      id: toastId,
      message,
      type
    };

    // Add toast
    const currentToasts = this.toastsSubject.value;
    this.toastsSubject.next([...currentToasts, toast]);
    console.log(`[Toast] Added toast #${toastId}: "${message}" for ${duration}ms`);

    // Remove toast after duration - run outside Angular zone for better performance
    this.ngZone.runOutsideAngular(() => {
      setTimeout(() => {
        console.log(`[Toast] Timer fired for toast #${toastId}, removing...`);
        // Run removal inside Angular zone to trigger change detection
        this.ngZone.run(() => {
          this.removeToast(toastId);
        });
      }, duration);
    });
  }

  /**
   * Remove a toast by ID
   */
  private removeToast(toastId: number): void {
    const currentToasts = this.toastsSubject.value;
    console.log(`[Toast] Removing toast #${toastId}. Current toasts before: [${currentToasts.map(t => t.id).join(', ')}]`);
    const filtered = currentToasts.filter(t => t.id !== toastId);
    console.log(`[Toast] Toasts after removal: [${filtered.map(t => t.id).join(', ')}]`);
    this.toastsSubject.next(filtered);
  }

  /**
   * Show success toast (green)
   */
  success(message: string, duration: number = 2000): void {
    this.showToast(message, 'success', duration);
  }

  /**
   * Show error toast (red)
   */
  error(message: string, duration: number = 3000): void {
    this.showToast(message, 'error', duration);
  }

  /**
   * Show info toast (blue)
   */
  info(message: string, duration: number = 2000): void {
    this.showToast(message, 'info', duration);
  }
}
