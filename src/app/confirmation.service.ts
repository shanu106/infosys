import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ConfirmationDialog {
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  onConfirm: () => void;
  onCancel: () => void;
}

@Injectable({
  providedIn: 'root'
})
export class ConfirmationService {
  private dialogSubject = new BehaviorSubject<ConfirmationDialog | null>(null);
  public dialog$ = this.dialogSubject.asObservable();

  show(
    message: string,
    onConfirm: () => void,
    onCancel?: () => void,
    title: string = 'Confirm',
    confirmText: string = 'Delete',
    cancelText: string = 'Cancel'
  ) {
    this.dialogSubject.next({
      title,
      message,
      confirmText,
      cancelText,
      onConfirm,
      onCancel: onCancel || (() => {})
    });
  }

  confirm() {
    const dialog = this.dialogSubject.value;
    if (dialog) {
      dialog.onConfirm();
      this.close();
    }
  }

  cancel() {
    const dialog = this.dialogSubject.value;
    if (dialog) {
      dialog.onCancel();
      this.close();
    }
  }

  close() {
    this.dialogSubject.next(null);
  }
}
