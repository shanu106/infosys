import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, User } from './auth.service';
import { AuthApiService } from './auth-api.service';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-profile-edit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile-edit.component.html',
  styleUrls: ['./profile-edit.component.css']
})
export class ProfileEditComponent implements OnInit {
  @Output() close = new EventEmitter<void>();

  currentUser: User | null = null;

  // Profile fields
  name: string = '';
  email: string = '';
  avatar: string = '';

  // Password fields
  showPasswordSection = false;
  currentPassword: string = '';
  newPassword: string = '';
  confirmPassword: string = '';
  showCurrentPassword = false;
  showNewPassword = false;

  // Avatar picker
  showAvatarPicker = false;
  activeAvatarTab: 'emoji' | 'gallery' = 'emoji';
  selectedAvatarPreview: string = '';

  // Loading state
  isSaving = false;

  // Emoji categories
  emojiCategories = [
    {
      name: 'Smileys',
      emojis: ['😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😙', '🥲', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🫡', '🤐', '🤨', '😐', '😑', '😶', '🫥', '😏', '😒', '🙄', '😬', '🤥', '🫨', '😌', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕', '🤢', '🤮', '🥵', '🥶', '🥴', '😵', '🤯', '🤠', '🥳', '🥸', '😎', '🤓', '🧐']
    },
    {
      name: 'People',
      emojis: ['👶', '👧', '🧒', '👦', '👩', '🧑', '👨', '👩‍🦱', '🧑‍🦱', '👨‍🦱', '👩‍🦰', '🧑‍🦰', '👨‍🦰', '👱‍♀️', '👱', '👱‍♂️', '👩‍🦳', '🧑‍🦳', '👨‍🦳', '👩‍🦲', '🧑‍🦲', '👨‍🦲', '🧔‍♀️', '🧔', '🧔‍♂️', '👵', '🧓', '👴', '👲', '👳‍♀️', '👳', '👳‍♂️', '🧕', '👮‍♀️', '👮', '👮‍♂️', '👷‍♀️', '👷', '👷‍♂️', '💂‍♀️', '💂', '💂‍♂️', '🕵️‍♀️', '🕵️', '🕵️‍♂️', '👩‍⚕️', '🧑‍⚕️', '👨‍⚕️', '👩‍🌾', '🧑‍🌾', '👨‍🌾', '👩‍🍳', '🧑‍🍳', '👨‍🍳', '👩‍🎓', '🧑‍🎓', '👨‍🎓', '👩‍🎤', '🧑‍🎤', '👨‍🎤', '👩‍💻', '🧑‍💻', '👨‍💻', '👩‍🚀', '🧑‍🚀', '👨‍🚀']
    },
    {
      name: 'Animals',
      emojis: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐻‍❄️', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🙈', '🙉', '🙊', '🐒', '🐔', '🐧', '🐦', '🐤', '🐣', '🐥', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🪱', '🐛', '🦋', '🐌', '🐞', '🐜', '🪰', '🪲', '🪳', '🦟', '🦗', '🕷️', '🦂', '🐢', '🐍', '🦎', '🦖', '🦕', '🐙', '🦑', '🪼', '🦐', '🦞', '🦀', '🐡', '🐠', '🐟', '🐬', '🐳']
    },
    {
      name: 'Nature',
      emojis: ['🌸', '💮', '🏵️', '🌹', '🥀', '🌺', '🌻', '🌼', '🌷', '🪻', '🌱', '🪴', '🌲', '🌳', '🌴', '🌵', '🌾', '🌿', '☘️', '🍀', '🍁', '🍂', '🍃', '🪹', '🪺', '🍄', '🌍', '🌎', '🌏', '🌕', '🌖', '🌗', '🌘', '🌑', '🌒', '🌓', '🌔', '🌚', '🌝', '🌛', '🌜', '☀️', '🌤️', '⛅', '🌥️', '☁️', '🌦️', '🌧️', '⛈️', '🌩️', '🌨️', '❄️', '☃️', '⛄', '🌬️', '💨', '🌪️', '🌫️', '🌈', '🔥', '💧', '🌊', '⭐', '🌟']
    },
    {
      name: 'Fun',
      emojis: ['⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🪀', '🏓', '🏸', '🏒', '🎯', '🪃', '🎮', '🕹️', '🎲', '🧩', '🎭', '🎨', '🎬', '🎤', '🎧', '🎼', '🎹', '🥁', '🪘', '🎷', '🎺', '🪗', '🎸', '🎻', '🪕', '🎪', '🎠', '🎡', '🎢', '🏆', '🥇', '🥈', '🥉', '🏅', '🎖️', '🏵️', '🎗️', '🎫', '🎟️', '🎪', '💎', '👑', '💍', '🪄', '🧸', '🎀', '🎁', '🎈', '🎉', '🎊', '🪅', '🪩', '🎐', '🎏']
    }
  ];

  constructor(
    private authService: AuthService,
    private authApiService: AuthApiService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    if (this.currentUser) {
      this.name = this.currentUser.name;
      this.email = this.currentUser.email;
      this.avatar = this.currentUser.avatar || '';
      this.selectedAvatarPreview = this.avatar;
    }
  }

  closeModal() {
    this.close.emit();
  }

  onOverlayClick(event: MouseEvent) {
    if ((event.target as HTMLElement).classList.contains('profile-modal-overlay')) {
      this.closeModal();
    }
  }

  // Avatar methods
  toggleAvatarPicker() {
    this.showAvatarPicker = !this.showAvatarPicker;
  }

  selectAvatarTab(tab: 'emoji' | 'gallery') {
    this.activeAvatarTab = tab;
  }

  selectEmoji(emoji: string) {
    this.selectedAvatarPreview = emoji;
    this.avatar = emoji;
    this.showAvatarPicker = false;
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || !input.files[0]) return;

    const file = input.files[0];

    // Validate file type
    if (!file.type.startsWith('image/')) {
      this.toastService.error('Please select an image file');
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      this.toastService.error('Image must be smaller than 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      this.selectedAvatarPreview = result;
      this.avatar = result;
      this.showAvatarPicker = false;
    };
    reader.readAsDataURL(file);
  }

  removeAvatar() {
    this.selectedAvatarPreview = '';
    this.avatar = '';
    this.showAvatarPicker = false;
  }

  // Password toggle
  togglePasswordSection() {
    this.showPasswordSection = !this.showPasswordSection;
    if (!this.showPasswordSection) {
      this.currentPassword = '';
      this.newPassword = '';
      this.confirmPassword = '';
    }
  }

  // Check if avatar is an emoji (not a data URL)
  isEmoji(value: string): boolean {
    return !!value && !value.startsWith('data:');
  }

  // Get initials for default avatar
  getInitials(): string {
    if (this.name) {
      const parts = this.name.split(' ');
      if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
      }
      return this.name.substring(0, 2).toUpperCase();
    }
    if (this.email) {
      return this.email.substring(0, 2).toUpperCase();
    }
    return 'U';
  }

  getAvatarColor(): string {
    const colors = ['#7c3aed', '#8b5cf6', '#9333ea', '#a855f7', '#c084fc', '#6d28d9', '#5b21b6', '#d8b4fe'];
    let hash = 0;
    const str = this.email || '';
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  }

  // Save profile
  saveProfile() {
    if (!this.currentUser) return;

    // Validate name
    if (!this.name.trim()) {
      this.toastService.error('Name cannot be empty');
      return;
    }

    // Validate password if changing
    if (this.showPasswordSection) {
      if (!this.currentPassword) {
        this.toastService.error('Please enter your current password');
        return;
      }
      if (!this.newPassword) {
        this.toastService.error('Please enter a new password');
        return;
      }
      if (this.newPassword.length < 6) {
        this.toastService.error('New password must be at least 6 characters');
        return;
      }
      if (this.newPassword !== this.confirmPassword) {
        this.toastService.error('Passwords do not match');
        return;
      }
    }

    this.isSaving = true;

    const updates: any = {
      name: this.name.trim(),
      avatar: this.avatar
    };

    if (this.showPasswordSection) {
      updates.currentPassword = this.currentPassword;
      updates.password = this.newPassword;
    }

    this.authApiService.updateProfile(this.currentUser.id, updates).subscribe({
      next: (response) => {
        if (response.success) {
          // Update locally
          this.authService.updateProfile({
            name: this.name.trim(),
            avatar: this.avatar
          });

          // Update password locally too if changed
          if (this.showPasswordSection) {
            this.authService.updatePassword(this.currentPassword, this.newPassword);
          }

          this.toastService.success(`✓ ${response.message}`);
          this.closeModal();
        }
        this.isSaving = false;
      },
      error: (error) => {
        const msg = error.error?.message || 'Failed to update profile';
        this.toastService.error(msg);
        this.isSaving = false;
      }
    });
  }
}
