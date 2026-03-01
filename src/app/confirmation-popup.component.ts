import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfirmationService, ConfirmationDialog } from './confirmation.service';

@Component({
  selector: 'app-confirmation-popup',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confirmation-popup.component.html',
  styleUrls: ['./confirmation-popup.component.css']
})
export class ConfirmationPopupComponent implements OnInit {
  dialog: ConfirmationDialog | null = null;

  constructor(private confirmationService: ConfirmationService) {}

  ngOnInit() {
    this.confirmationService.dialog$.subscribe(dialog => {
      this.dialog = dialog;
    });
  }

  onConfirm() {
    this.confirmationService.confirm();
  }

  onCancel() {
    this.confirmationService.cancel();
  }
}
