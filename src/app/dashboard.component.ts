import { Component, OnInit, ChangeDetectorRef, Renderer2, ViewEncapsulation } from '@angular/core';
import { trigger, state, style, animate, transition } from '@angular/animations';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DragDropModule, CdkDragDrop, transferArrayItem, moveItemInArray } from '@angular/cdk/drag-drop';
import { Router } from '@angular/router';
import { ToastComponent } from './toast.component';
import { ToastService } from './toast.service';
import { ConfirmationPopupComponent } from './confirmation-popup.component';
import { ConfirmationService } from './confirmation.service';
import { AuthPopupComponent } from './auth-popup.component';
import { AuthService, User } from './auth.service';
import { AuthApiService } from './auth-api.service';
import { TaskService } from './task.service';
import { ProfileEditComponent } from './profile-edit.component';

export interface Task {
  id: number;
  title: string;
  description: string;
  columnId: string;
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  dueTime?: string;
  attachments?: TaskAttachment[];
}

export interface TaskAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  dataUrl: string;
}

export interface Column {
  id: string;
  title: string;
  tasks: Task[];
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [FormsModule, CommonModule, DragDropModule, ToastComponent, ConfirmationPopupComponent, AuthPopupComponent, ProfileEditComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  encapsulation: ViewEncapsulation.None,
  animations: [
    trigger('splashAnimation', [
      state('enter', style({
        opacity: 1,
        transform: 'translateY(0)'
      })),
      state('exit', style({
        opacity: 0,
        transform: 'translateY(-100%)'
      })),
      transition(':enter', [
        style({ opacity: 1, transform: 'translateY(0)' }),
        animate('2000ms 800ms ease-in-out', style({ opacity: 0, transform: 'translateY(-100%)' }))
      ])
    ])
  ]
})
export class DashboardComponent implements OnInit {
  columns: Column[] = [];
  allTasks: Task[] = [];

  searchText: string = '';
  currentView: string = 'laptop';
  isDarkTheme: boolean = false;

  // Welcome splash screen
  showWelcomeSplash: boolean = true;

  // Authentication
  currentUser: User | null = null;
  isGuestMode: boolean = false;
  showAuthPopup = false;
  showProfileMenu = false;
  showProfileEdit = false;

  showTaskModal = false;
  isEditMode = false;
  isSubmittingTask = false;

  taskForm: Task = {
    id: 0,
    title: '',
    description: '',
    columnId: '',
    priority: 'medium',
    dueDate: '',
    dueTime: ''
  };

  // Add column modal
  showColumnModal = false;
  newColumnName: string = '';

  // Stats graph modal
  showStatsGraph = false;

  // Attachment viewer
  activeAttachment: TaskAttachment | null = null;

  // Scroll behavior properties
  isScrolling = false;
  scrollStartX = 0;
  scrollStartScrollLeft = 0;

  // Auto-scroll during drag properties
  isDraggingTask = false;
  autoScrollInterval: any = null;
  scrollContainer: HTMLElement | null = null;

  constructor(
    private cdr: ChangeDetectorRef,
    private renderer: Renderer2,
    private toastService: ToastService,
    private confirmationService: ConfirmationService,
    private authService: AuthService,
    private authApiService: AuthApiService,
    private router: Router,
    private taskService: TaskService
  ) {}

  ngOnInit() {
    // Hide splash screen when animation completes (800ms delay + 2000ms animation = 2800ms)
    setTimeout(() => {
      this.showWelcomeSplash = false;
      this.cdr.detectChanges();
    }, 2800);

    // Load saved theme preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      this.renderer.addClass(document.documentElement, 'dark-theme');
      this.isDarkTheme = true;
    } else {
      this.isDarkTheme = false;
    }

    // Check guest mode
    this.isGuestMode = localStorage.getItem('guestMode') === 'true';

    // Subscribe to current user from auth service
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.showProfileMenu = false; // Close menu when user changes
      // When user logs in or logs out, reload tasks for that user
      this.loadColumnsAndTasks();
      this.cdr.detectChanges();
    });

    // Load columns and tasks from localStorage
    this.loadColumnsAndTasks();

    // Add click outside listener to close profile menu
    document.addEventListener('click', (event) => this.handleClickOutside(event));
  }

  /**
   * Handle clicks outside profile menu to close it
   */
  private handleClickOutside(event: MouseEvent) {
    const profileContainer = document.querySelector('.profile-picture-container');
    const target = event.target as HTMLElement;
    
    if (profileContainer && !profileContainer.contains(target)) {
      this.showProfileMenu = false;
    }
  }

  /**
   * Load columns and tasks from localStorage
   * Initialize with default columns if none exist
   * Tasks are stored per logged-in user
   */
  loadColumnsAndTasks() {
    // Use user-specific storage key if logged in
    const userKey = this.currentUser ? `kanban_columns_${this.currentUser.email}` : 'kanban_columns';
    const tasksKey = this.currentUser ? `kanban_tasks_${this.currentUser.email}` : 'kanban_tasks';
    
    const savedColumns = localStorage.getItem(userKey);
    const savedTasks = localStorage.getItem(tasksKey);

    if (savedColumns) {
      this.columns = JSON.parse(savedColumns);
      this.allTasks = savedTasks
        ? JSON.parse(savedTasks).map((task: Task) => ({
            ...task,
            attachments: Array.isArray(task.attachments) ? task.attachments : []
          }))
        : [];
      // Sync tasks array with column tasks
      this.syncTasksWithColumns();
    } else {
      // Initialize with default columns
      this.columns = [
        { id: 'todo', title: 'To Do', tasks: [] },
        { id: 'inprogress', title: 'In Progress', tasks: [] },
        { id: 'done', title: 'Done', tasks: [] }
      ];
      this.allTasks = [];
      this.saveColumnsAndTasks();
    }
  }

  /**
   * Sync allTasks array with tasks in columns
   */
  syncTasksWithColumns() {
    this.columns.forEach(column => {
      column.tasks = this.allTasks.filter(task => task.columnId === column.id);
    });
  }

  /**
   * Save columns and tasks to localStorage
   * Saves user-specific data if user is logged in
   */
  saveColumnsAndTasks() {
    // Use user-specific storage key if logged in
    const userKey = this.currentUser ? `kanban_columns_${this.currentUser.email}` : 'kanban_columns';
    const tasksKey = this.currentUser ? `kanban_tasks_${this.currentUser.email}` : 'kanban_tasks';
    
    localStorage.setItem(userKey, JSON.stringify(this.columns));
    localStorage.setItem(tasksKey, JSON.stringify(this.allTasks));
  }

  /**
   * Add a new column
   */
  openAddColumnModal() {
    this.showColumnModal = true;
    this.newColumnName = '';
  }

  closeColumnModal() {
    this.showColumnModal = false;
    this.newColumnName = '';
  }

  addColumn() {
    if (this.newColumnName.trim()) {
      const newColumn: Column = {
        id: Date.now().toString(),
        title: this.newColumnName.trim(),
        tasks: []
      };

      // Call API to create column
      this.taskService.createColumn({
        id: newColumn.id,
        title: newColumn.title
      }).subscribe(
        (response) => {
          this.columns.push(newColumn);
          this.saveColumnsAndTasks();
          
          // Show success toast with status code
          this.toastService.showToast(
            `${response.message} (Status: ${response.statusCode})`,
            'success',
            3000
          );
          this.closeColumnModal();
        },
        (error) => {
          this.toastService.error('Failed to create column');
          console.error('Column creation error:', error);
        }
      );
    } else {
      this.toastService.error('Please enter a column name');
    }
  }

  /**
   * Delete a column (only if it has no tasks)
   */
  deleteColumn(columnId: string) {
    const column = this.columns.find(c => c.id === columnId);
    
    if (column && column.tasks.length > 0) {
      this.toastService.error(
        `Cannot delete "${column.title}" - it still contains ${column.tasks.length} task(s).`
      );
      return;
    }

    // Show confirmation popup
    this.confirmationService.show(
      `Are you sure you want to delete the column "${column?.title}"?`,
      () => {
        // Confirmed - call API to delete the column
        this.taskService.deleteColumn(columnId).subscribe(
          (response) => {
            const index = this.columns.findIndex(c => c.id === columnId);
            if (index !== -1) {
              this.columns.splice(index, 1);
              this.saveColumnsAndTasks();
            }
            
            // Show success toast with status code
            this.toastService.showToast(
              `${response.message} (Status: ${response.statusCode})`,
              'success',
              3000
            );
          },
          (error) => {
            this.toastService.error('Failed to delete column');
            console.error('Column deletion error:', error);
          }
        );
      },
      () => {
        // Cancelled - do nothing
      },
      'Delete Column',
      'Delete',
      'Cancel'
    );
  }

  /**
   * Get drop list IDs for all columns (for drag-drop connection)
   */
  getDropListIds(): string[] {
    return this.columns.map(col => col.id);
  }

  /**
   * Sort tasks by due date/time and priority
   */
  sortTasks(tasks: Task[]): Task[] {
    return tasks.sort((a, b) => {
      const aDateTime = this.getDateTime(a);
      const bDateTime = this.getDateTime(b);
      
      if (aDateTime !== null && bDateTime !== null) {
        const comparison = aDateTime.getTime() - bDateTime.getTime();
        if (comparison !== 0) {
          return comparison;
        }
      } else if (aDateTime !== null) {
        return -1;
      } else if (bDateTime !== null) {
        return 1;
      }
      
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }

  getDateTime(task: Task): Date | null {
    if (task.dueDate && task.dueTime) {
      const dateTimeString = `${task.dueDate}T${task.dueTime}`;
      const date = new Date(dateTimeString);
      return isNaN(date.getTime()) ? null : date;
    }
    return null;
  }

  getDaysAgo(task: Task): string {
    if (!task.dueDate) return '';
    
    const dueDate = new Date(task.dueDate);
    const today = new Date();
    
    dueDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Tomorrow';
    } else if (diffDays === -1) {
      return 'Yesterday';
    } else if (diffDays > 0) {
      return `in ${diffDays} days`;
    } else {
      return `${Math.abs(diffDays)} days ago`;
    }
  }

  /**
   * Filter tasks in columns based on search text
   */
  filterTasks() {
    this.columns.forEach(column => {
      column.tasks = this.sortTasks(
        this.allTasks.filter(
          task => task.columnId === column.id && this.taskMatchesSearch(task)
        )
      );
    });
  }

  taskMatchesSearch(task: Task): boolean {
    if (!this.searchText) return true;
    const text = this.searchText.toLowerCase();
    return task.title.toLowerCase().includes(text) || task.description.toLowerCase().includes(text);
  }

  /**
   * Open task modal for adding a new task
   * For new tasks, default to the first column
   */
  openAddTaskModal(columnId?: string) {
    this.isEditMode = false;
    const defaultColumn = columnId || this.columns[0]?.id || 'todo';
    this.taskForm = {
      id: 0,
      title: '',
      description: '',
      columnId: defaultColumn,
      priority: 'medium',
      dueDate: '',
      dueTime: '',
      attachments: []
    };
    this.showTaskModal = true;
  }

  /**
   * Edit an existing task
   */
  editTask(task: Task) {
    this.isEditMode = true;
    this.taskForm = {
      ...task,
      attachments: [...(task.attachments || [])]
    };
    this.showTaskModal = true;
  }

  /**
   * Save a task (create or update)
   */
  saveTask() {
    // Prevent double submission
    if (this.isSubmittingTask) {
      return;
    }

    // Validate required fields
    if (!this.taskForm.title.trim()) {
      this.toastService.error('Please enter a task title');
      return;
    }

    if (!this.taskForm.columnId) {
      this.toastService.error('Please select a column');
      return;
    }

    this.isSubmittingTask = true;

    if (this.isEditMode) {
      // Call API to update task
      this.taskService.updateTask(this.taskForm.id.toString(), {
        title: this.taskForm.title.trim(),
        description: this.taskForm.description.trim(),
        status: this.taskForm.columnId as any
      }).subscribe(
        (response) => {
          const index = this.allTasks.findIndex(t => t.id === this.taskForm.id);
          if (index !== -1) {
            this.allTasks[index] = { ...this.taskForm };
          }
          
          this.toastService.showToast(
            `${response.message} (Status: ${response.statusCode})`,
            'success',
            3000
          );
          
          this.closeModal();
          setTimeout(() => {
            this.filterTasks();
            this.saveColumnsAndTasks();
            this.cdr.detectChanges();
          }, 0);
          this.isSubmittingTask = false;
        },
        (error) => {
          this.toastService.error('Failed to update task');
          console.error('Task update error:', error);
          this.isSubmittingTask = false;
        }
      );
    } else {
      // Call mock API to create task - simulates 200 response
      const newTask = {
        title: this.taskForm.title.trim(),
        description: this.taskForm.description.trim(),
        status: 'todo' as const,
        boardId: this.taskForm.columnId
      };

      this.taskService.createTask(newTask).subscribe(
        (response) => {
          // Add task to local state - use server-returned ID for consistency
          this.taskForm.id = Number(response.data?.id) || Date.now();
          this.allTasks.push({ ...this.taskForm });
          
          // Show success toast - auto-dismiss in 3 seconds
          this.toastService.showToast(
            `✓ ${response.message} (Status: ${response.statusCode})`,
            'success',
            3000
          );
          
          // Close modal FIRST for immediate visual feedback
          this.closeModal();
          
          // Defer heavy operations to next tick
          setTimeout(() => {
            this.filterTasks();
            this.saveColumnsAndTasks();
            this.cdr.detectChanges();
          }, 0);
          this.isSubmittingTask = false;
        },
        (error) => {
          this.toastService.error('Failed to create task');
          console.error('Task creation error:', error);
          this.isSubmittingTask = false;
        }
      );
    }
  }

  closeModal() {
    this.showTaskModal = false;
    this.isEditMode = false;
    // Reset form fields completely
    this.taskForm = {
      id: 0,
      title: '',
      description: '',
      columnId: '',
      priority: 'medium',
      dueDate: '',
      dueTime: '',
      attachments: []
    };
  }

  async onAttachmentsSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const files = input.files;

    if (!files || files.length === 0) {
      return;
    }

    const maxAttachmentCount = 5;
    const maxSingleFileBytes = 3 * 1024 * 1024;
    const existingAttachments = this.taskForm.attachments || [];

    if (existingAttachments.length >= maxAttachmentCount) {
      this.toastService.error(`Maximum ${maxAttachmentCount} attachments allowed`);
      input.value = '';
      return;
    }

    const selectedFiles = Array.from(files).slice(0, maxAttachmentCount - existingAttachments.length);
    const validFiles = selectedFiles.filter(file => {
      if (file.size > maxSingleFileBytes) {
        this.toastService.error(`File too large: ${file.name} (max 3MB)`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) {
      input.value = '';
      return;
    }

    const newAttachments = await Promise.all(validFiles.map(file => this.fileToAttachment(file)));
    this.taskForm.attachments = [...existingAttachments, ...newAttachments];
    input.value = '';
  }

  removeAttachment(index: number) {
    if (!this.taskForm.attachments) {
      return;
    }

    this.taskForm.attachments.splice(index, 1);
  }

  viewAttachment(attachment: TaskAttachment) {
    this.activeAttachment = attachment;
  }

  closeAttachmentViewer() {
    this.activeAttachment = null;
  }

  isImageAttachment(attachment: TaskAttachment): boolean {
    return attachment.type.startsWith('image/');
  }

  formatFileSize(sizeInBytes: number): string {
    if (sizeInBytes < 1024) {
      return `${sizeInBytes} B`;
    }

    if (sizeInBytes < 1024 * 1024) {
      return `${(sizeInBytes / 1024).toFixed(1)} KB`;
    }

    return `${(sizeInBytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  private fileToAttachment(file: File): Promise<TaskAttachment> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        resolve({
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          name: file.name,
          type: file.type || 'application/octet-stream',
          size: file.size,
          dataUrl: reader.result as string
        });
      };

      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  /**
   * Handle drag and drop between columns
   */
  onColumnDrop(event: CdkDragDrop<Column[]>) {
    if (event.previousIndex === event.currentIndex) {
      return;
    }

    moveItemInArray(this.columns, event.previousIndex, event.currentIndex);
    this.saveColumnsAndTasks();

    this.toastService.showToast('Column order updated', 'success', 2000);
  }

  /**
   * Handle drag and drop between tasks
   */
  onDrop(event: CdkDragDrop<Task[]>) {
    this.stopAutoScroll();

    if (event.previousContainer === event.container) {
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    } else {
      const droppedTask = event.previousContainer.data[event.previousIndex];

      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );

      // Update the task's columnId based on the target container
      const previousColumnId = droppedTask.columnId;
      droppedTask.columnId = event.container.id;

      // Update in allTasks array immediately
      const taskIndex = this.allTasks.findIndex(t => t.id === droppedTask.id);
      if (taskIndex !== -1) {
        this.allTasks[taskIndex] = { ...droppedTask };
      }

      // Call API to update task status
      this.taskService.updateTask(droppedTask.id.toString(), {
        status: event.container.id as any
      }).subscribe(
        (response) => {
          // Show success toast with status code
          this.toastService.showToast(
            `Task moved (Status: ${response.statusCode})`,
            'success',
            2000
          );
        },
        (error) => {
          // API failed but local state is already updated and saved
          console.error('Task update API error:', error);
        }
      );
    }

    // Re-sort and save
    this.columns.forEach(column => {
      column.tasks = this.sortTasks(column.tasks);
    });
    this.saveColumnsAndTasks();
  }

  /**
   * Start auto-scroll when dragging tasks
   */
  onDragStart() {
    this.isDraggingTask = true;
    this.scrollContainer = document.querySelector('.scroll-container') as HTMLElement;
    this.startAutoScroll();
  }

  /**
   * Stop auto-scroll when drag ends
   */
  onDragEnd() {
    this.isDraggingTask = false;
    this.stopAutoScroll();
  }

  /**
   * Start auto-scroll to move columns
   */
  private startAutoScroll() {
    this.stopAutoScroll();
    
    this.autoScrollInterval = setInterval(() => {
      if (!this.isDraggingTask || !this.scrollContainer) {
        this.stopAutoScroll();
        return;
      }

      const draggedElement = document.querySelector('.cdk-drag-preview') as HTMLElement;
      if (!draggedElement) return;

      const scrollRect = this.scrollContainer.getBoundingClientRect();
      const dragRect = draggedElement.getBoundingClientRect();
      
      const maxScrollSpeed = 350;
      const edgeThreshold = 120;

      // Scroll right when dragging near right edge
      if (dragRect.right > scrollRect.right - edgeThreshold) {
        const distance = dragRect.right - (scrollRect.right - edgeThreshold);
        const speed = (distance / edgeThreshold) * maxScrollSpeed;
        this.scrollContainer.scrollLeft += Math.max(2, speed);
      }
      // Scroll left when dragging near left edge
      else if (dragRect.left < scrollRect.left + edgeThreshold) {
        const distance = (scrollRect.left + edgeThreshold) - dragRect.left;
        const speed = (distance / edgeThreshold) * maxScrollSpeed;
        this.scrollContainer.scrollLeft -= Math.max(2, speed);
      }
    }, 20);
  }

  /**
   * Stop auto-scroll
   */
  private stopAutoScroll() {
    if (this.autoScrollInterval) {
      clearInterval(this.autoScrollInterval);
      this.autoScrollInterval = null;
    }
  }

  /**
   * Toggle dark theme
   */
  toggleTheme() {
    this.isDarkTheme = !this.isDarkTheme;
    
    if (this.isDarkTheme) {
      document.documentElement.classList.toggle('dark-theme', true);
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.toggle('dark-theme', false);
      localStorage.setItem('theme', 'light');
    }
    
    this.cdr.detectChanges();
  }

  /**
   * Open authentication popup
   */
  openAuthPopup() {
    this.showAuthPopup = true;
  }

  /**
   * Close authentication popup
   */
  closeAuthPopup() {
    this.showAuthPopup = false;
  }

  /**
   * Open profile edit modal
   */
  openProfileEdit() {
    this.showProfileMenu = false;
    this.showProfileEdit = true;
  }

  /**
   * Close profile edit modal
   */
  closeProfileEdit() {
    this.showProfileEdit = false;
  }

  /**
   * Logout the current user
   */
  logout() {
    this.confirmationService.show(
      'Are you sure you want to logout?',
      () => {
        // Call logout API
        this.authApiService.logout().subscribe(
          (response) => {
            this.authService.logout();
            // Clear guest mode flag
            localStorage.removeItem('guestMode');
            localStorage.removeItem('authToken');
            // Clear search and reload
            this.searchText = '';
            this.currentUser = null;
            this.isGuestMode = false;
            this.toastService.success(`✓ ${response.message} (Status: ${response.statusCode})`);
            this.router.navigate(['/login']);
            this.cdr.detectChanges();
          },
          (error) => {
            console.error('Logout error:', error);
            this.toastService.error('Logout failed');
          }
        );
      },
      () => {
        // Cancelled - do nothing
      },
      'Logout',
      'Logout',
      'Cancel'
    );
  }

  /**
   * Toggle profile dropdown menu
   */
  toggleProfileMenu() {
    this.showProfileMenu = !this.showProfileMenu;
  }

  /**
   * Close profile menu when clicking outside
   */
  closeProfileMenu() {
    this.showProfileMenu = false;
  }

  /**
   * Generate avatar initials from email
   */
  getAvatarInitials(email: string): string {
    const parts = email.split('@')[0].split('.');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return email.substring(0, 2).toUpperCase();
  }

  /**
   * Check if avatar value is an emoji (not a data URL)
   */
  isEmojiAvatar(value: string): boolean {
    return !!value && !value.startsWith('data:') && !value.startsWith('http');
  }

  /**
   * Generate consistent avatar color based on email
   */
  getAvatarColor(email: string): string {
    const colors = [
      '#7c3aed', // purple
      '#8b5cf6', // purple-light
      '#9333ea', // purple-dark
      '#a855f7', // purple-lighter
      '#c084fc', // purple-very-light
      '#6d28d9', // purple-very-dark
      '#5b21b6', // purple-darkest
      '#d8b4fe'  // purple-pale
    ];
    
    let hash = 0;
    for (let i = 0; i < email.length; i++) {
      hash = email.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    const index = Math.abs(hash) % colors.length;
    return colors[index];
  }

  /**
   * Delete a task
   */
  deleteTask(task: Task) {
    this.confirmationService.show(
      `Are you sure you want to delete "${task.title}"?`,
      () => {
        const removeTaskFromLocalState = () => {
          const index = this.allTasks.findIndex(t => t.id === task.id);
          if (index !== -1) {
            this.allTasks.splice(index, 1);
            this.saveColumnsAndTasks();
            this.filterTasks();
          }
        };

        // Confirmed - call API to delete task
        this.taskService.deleteTask(task.id.toString()).subscribe(
          (response) => {
            removeTaskFromLocalState();
            
            // Show success toast with status code
            this.toastService.showToast(
              `${response.message} (Status: ${response.statusCode})`,
              'success',
              3000
            );
          },
          (error) => {
            // Tasks may exist only in localStorage; if server returns 404, still delete locally.
            if (error?.status === 404 || error?.error?.statusCode === 404) {
              removeTaskFromLocalState();
              this.toastService.showToast(
                'Task removed locally',
                'success',
                3000
              );
              return;
            }

            this.toastService.error('Failed to delete task');
            console.error('Task deletion error:', error);
          }
        );
      },
      () => {
        // Cancelled - do nothing
      },
      'Delete Task',
      'Delete',
      'Cancel'
    );
  }

  setView(view: string) {
    this.currentView = view;
  }

  addTaskFromSearch() {
    if (this.searchText.trim()) {
      this.filterTasks();
    }
  }

  /**
   * Get task counts for each column
   */
  getColumnTaskCount(columnId: string): number {
    return this.allTasks.filter(t => t.columnId === columnId).length;
  }

  getTotalCount(): number {
    return this.allTasks.length;
  }

  /**
   * Get percentage of tasks in a specific column
   */
  getColumnPercentage(columnId: string): number {
    const total = this.allTasks.length;
    if (total === 0) return 0;
    return Math.round((this.allTasks.filter(t => t.columnId === columnId).length / total) * 100);
  }

  /**
   * Get overall completion percentage (tasks in last column are considered "completed")
   */
  getOverallCompletionPercent(): number {
    const total = this.allTasks.length;
    if (total === 0) return 0;
    // Last column is considered the "done/completed" column
    const lastColumn = this.columns[this.columns.length - 1];
    if (!lastColumn) return 0;
    const completedCount = this.allTasks.filter(t => t.columnId === lastColumn.id).length;
    return Math.round((completedCount / total) * 100);
  }

  /**
   * Get color for column progress based on index
   */
  getColumnColor(index: number): string {
    const colors = ['#3b82f6', '#f59e0b', '#10b981', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899', '#f97316'];
    return colors[index % colors.length];
  }

  getColumnColorLight(index: number): string {
    const colors = ['#93c5fd', '#fcd34d', '#6ee7b7', '#c4b5fd', '#fca5a5', '#67e8f9', '#f9a8d4', '#fdba74'];
    return colors[index % colors.length];
  }

  getDonutSegments(): { color: string; dash: string; offset: number }[] {
    const total = this.getTotalCount();
    if (total === 0) return [];
    const circumference = 2 * Math.PI * 70; // r=70
    let accumulated = 0;
    return this.columns.map((col, i) => {
      const pct = col.tasks.length / total;
      const segLen = pct * circumference;
      const gap = circumference - segLen;
      const offset = -accumulated;
      accumulated += segLen;
      return {
        color: this.getColumnColor(i),
        dash: `${segLen} ${gap}`,
        offset
      };
    });
  }

  getPriorityCount(priority: 'low' | 'medium' | 'high'): number {
    return this.allTasks.filter(t => t.priority === priority).length;
  }

  getPriorityPercent(priority: 'low' | 'medium' | 'high'): number {
    const total = this.allTasks.length;
    if (total === 0) return 0;
    return Math.round((this.getPriorityCount(priority) / total) * 100);
  }

  getPriorityDonutSegments(): { color: string; dash: string; offset: number }[] {
    const total = this.getTotalCount();
    if (total === 0) return [];
    const circumference = 2 * Math.PI * 70;
    const priorities: { key: 'high' | 'medium' | 'low'; color: string }[] = [
      { key: 'high', color: '#ef4444' },
      { key: 'medium', color: '#f59e0b' },
      { key: 'low', color: '#10b981' }
    ];
    let accumulated = 0;
    return priorities
      .filter(p => this.getPriorityCount(p.key) > 0)
      .map(p => {
        const pct = this.getPriorityCount(p.key) / total;
        const segLen = pct * circumference;
        const gap = circumference - segLen;
        const offset = -accumulated;
        accumulated += segLen;
        return { color: p.color, dash: `${segLen} ${gap}`, offset };
      });
  }

  getBarHeight(count: number): number {
    const max = Math.max(...this.columns.map(c => c.tasks.length), 1);
    // Return pixel height: max column gets 280px, others proportional
    return Math.max(Math.round((count / max) * 280), 8);
  }

  /**
   * Mouse drag scroll handlers
   */
  onMouseDown(event: MouseEvent) {
    const scrollContainer = (event.target as HTMLElement).closest('.scroll-container') as HTMLElement;
    if (!scrollContainer) return;

    this.isScrolling = true;
    this.scrollStartX = event.pageX || event.clientX;
    this.scrollStartScrollLeft = scrollContainer.scrollLeft;

    // Add smooth grab cursor
    scrollContainer.style.cursor = 'grabbing';

    // Prevent text selection during drag
    document.body.style.userSelect = 'none';

    // Add listeners for move and up events
    const onMouseMove = (moveEvent: MouseEvent) => this.handleMouseMove(moveEvent, scrollContainer);
    const onMouseUp = () => this.handleMouseUp(scrollContainer, onMouseMove, onMouseUp);

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp, { once: true });
  }

  private handleMouseMove(event: MouseEvent, scrollContainer: HTMLElement) {
    if (!this.isScrolling) return;

    event.preventDefault();
    const x = event.pageX || event.clientX;
    const walk = (x - this.scrollStartX) * 1.5; // Multiplier for scroll speed
    scrollContainer.scrollLeft = this.scrollStartScrollLeft - walk;
  }

  private handleMouseUp(
    scrollContainer: HTMLElement,
    onMouseMove: (event: MouseEvent) => void,
    onMouseUp: () => void
  ) {
    this.isScrolling = false;
    scrollContainer.style.cursor = 'grab';
    document.body.style.userSelect = 'auto';
    
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mouseup', onMouseUp);
  }

  /**
   * Touch swipe handlers for mobile
   */
  onTouchStart(event: TouchEvent) {
    if (event.touches.length !== 1) return;

    const scrollContainer = (event.target as HTMLElement).closest('.scroll-container') as HTMLElement;
    if (!scrollContainer) return;

    this.isScrolling = true;
    this.scrollStartX = event.touches[0].pageX || event.touches[0].clientX;
    this.scrollStartScrollLeft = scrollContainer.scrollLeft;
  }

  onTouchMove(event: TouchEvent) {
    if (!this.isScrolling || event.touches.length !== 1) return;

    const scrollContainer = (event.target as HTMLElement).closest('.scroll-container') as HTMLElement;
    if (!scrollContainer) return;

    const x = event.touches[0].pageX || event.touches[0].clientX;
    const walk = (x - this.scrollStartX) * 1.5;
    scrollContainer.scrollLeft = this.scrollStartScrollLeft - walk;
  }

  onTouchEnd() {
    this.isScrolling = false;
  }
}
