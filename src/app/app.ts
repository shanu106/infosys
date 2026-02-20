import { Component, OnInit, ChangeDetectorRef, Renderer2, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DragDropModule, CdkDragDrop, transferArrayItem, moveItemInArray } from '@angular/cdk/drag-drop';

export interface Task {
  id: number;
  title: string;
  description: string;
  status: 'todo' | 'inprogress' | 'done';
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  dueTime?: string;
}

@Component({
  selector: 'app-root',
  imports: [FormsModule, CommonModule, DragDropModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
  encapsulation: ViewEncapsulation.None,
})
export class AppComponent implements OnInit {
  allTasks: Task[] = [];
  todoTasks: Task[] = [];
  inprogressTasks: Task[] = [];
  doneTasks: Task[] = [];

  searchText: string = '';
  currentView: string = 'laptop';
  isDarkTheme: boolean = false;

  showTaskModal = false;
  isEditMode = false;

  taskForm: Task = {
    id: 0,
    title: '',
    description: '',
    status: 'todo',
    priority: 'medium',
    dueDate: '',
    dueTime: ''
  };

  constructor(private cdr: ChangeDetectorRef, private renderer: Renderer2) {}

  ngOnInit() {
    // Load saved theme preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      this.renderer.addClass(document.documentElement, 'dark-theme');
      this.isDarkTheme = true;
    } else {
      this.isDarkTheme = false;
    }

    this.allTasks = [];
    this.updateFilteredTasks();
  }

  updateFilteredTasks() {
    const filtered = this.allTasks.filter(task => this.taskMatchesSearch(task));
    this.todoTasks = this.sortTasks(filtered.filter(t => t.status === 'todo'));
    this.inprogressTasks = this.sortTasks(filtered.filter(t => t.status === 'inprogress'));
    this.doneTasks = this.sortTasks(filtered.filter(t => t.status === 'done'));
  }

  sortTasks(tasks: Task[]): Task[] {
    return tasks.sort((a, b) => {
      // First, sort by due date and time (earlier dates first - TOP PRIORITY)
      const aDateTime = this.getDateTime(a);
      const bDateTime = this.getDateTime(b);
      
      if (aDateTime !== null && bDateTime !== null) {
        const comparison = aDateTime.getTime() - bDateTime.getTime();
        if (comparison !== 0) {
          return comparison;
        }
      } else if (aDateTime !== null) {
        return -1; // Task with date/time comes first
      } else if (bDateTime !== null) {
        return 1; // Task without date/time comes after
      }
      
      // If same date/time, sort by priority (high > medium > low)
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
    
    // Reset time for fair date comparison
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

  filterTasks() {
    this.updateFilteredTasks();
  }

  taskMatchesSearch(task: Task): boolean {
    if (!this.searchText) return true;
    const text = this.searchText.toLowerCase();
    return task.title.toLowerCase().includes(text) || task.description.toLowerCase().includes(text);
  }

  openAddTaskModal() {
    this.isEditMode = false;
    this.taskForm = { id: 0, title: '', description: '', status: 'todo', priority: 'medium' };
    this.showTaskModal = true;
  }

  editTask(task: Task) {
    this.isEditMode = true;
    this.taskForm = { ...task };
    this.showTaskModal = true;
  }

  saveTask() {
    if (this.isEditMode) {
      const index = this.allTasks.findIndex(t => t.id === this.taskForm.id);
      this.allTasks[index] = { ...this.taskForm };
    } else {
      this.taskForm.id = Date.now();
      this.allTasks.push({ ...this.taskForm });
    }

    this.filterTasks();
    this.closeModal();
  }

  closeModal() {
    this.showTaskModal = false;
  }

  onDrop(event: CdkDragDrop<Task[]>) {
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

      // Update status based on container id
      if (event.container.id === 'todo-list') {
        droppedTask.status = 'todo';
      } else if (event.container.id === 'inprogress-list') {
        droppedTask.status = 'inprogress';
      } else if (event.container.id === 'done-list') {
        droppedTask.status = 'done';
      }

      // Update in main allTasks array
      const taskIndex = this.allTasks.findIndex(t => t.id === droppedTask.id);
      if (taskIndex !== -1) {
        this.allTasks[taskIndex] = { ...droppedTask };
      }
    }
    
    // Re-sort tasks after any drop event
    this.updateFilteredTasks();
  }

  toggleTheme() {
    console.log('Toggling theme. Current theme:', this.isDarkTheme ? 'dark' : 'light');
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

  deleteTask(task: Task) {
    const index = this.allTasks.findIndex(t => t.id === task.id);
    if (index !== -1) {
      this.allTasks.splice(index, 1);
      this.updateFilteredTasks();
    }
  }

  setView(view: string) {
    this.currentView = view;
  }

  addTaskFromSearch() {
    if (this.searchText.trim()) {
      this.filterTasks();
    }
  }

  moveToInProgress(task: Task) {
    task.status = 'inprogress';
    this.updateFilteredTasks();
  }

  moveToDone(task: Task) {
    task.status = 'done';
    this.updateFilteredTasks();
  }

  moveToTodo(task: Task) {
    task.status = 'todo';
    this.updateFilteredTasks();
  }

  getToDoCount(): number {
    return this.allTasks.filter(t => t.status === 'todo').length;
  }

  getInProgressCount(): number {
    return this.allTasks.filter(t => t.status === 'inprogress').length;
  }

  getDoneCount(): number {
    return this.allTasks.filter(t => t.status === 'done').length;
  }

  getTotalCount(): number {
    return this.allTasks.length;
  }
}
