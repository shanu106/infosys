# Quick Reference - Dynamic Kanban Implementation

## 📋 Quick Code Reference

### Component Properties (app.ts)
```typescript
export class AppComponent implements OnInit {
  columns: Column[] = [];              // Array of dynamic columns
  allTasks: Task[] = [];               // All tasks (source of truth)
  
  showColumnModal = false;             // Column modal visibility
  showTaskModal = false;               // Task modal visibility
  newColumnName: string = '';          // Input for new column name
  
  taskForm: Task = { ... };            // Current task being edited
  isEditMode = false;                  // Create vs Edit mode
}
```

---

## 🔑 Key Methods Quick Guide

### 1️⃣ Column Operations
```typescript
// Show modal to add new column
openAddColumnModal() { ... }

// Close column modal
closeColumnModal() { ... }

// Create new column from input
addColumn() { ... }

// Delete column (only if empty)
deleteColumn(columnId: string) { ... }

// Get all drop list IDs for drag-drop
getDropListIds(): string[] { ... }
```

### 2️⃣ Data Persistence
```typescript
// Load columns and tasks from localStorage
loadColumnsAndTasks() { ... }

// Synchronize column.tasks with allTasks
syncTasksWithColumns() { ... }

// Save all data to localStorage
saveColumnsAndTasks() { ... }
```

### 3️⃣ Task Operations
```typescript
// Create new task modal
openAddTaskModal(columnId?: string) { ... }

// Save task (create or update)
saveTask() { ... }

// Edit existing task
editTask(task: Task) { ... }

// Delete task
deleteTask(task: Task) { ... }

// Close task modal
closeModal() { ... }
```

### 4️⃣ Drag & Drop
```typescript
// Handle drop events between columns
onDrop(event: CdkDragDrop<Task[]>) { ... }

// Filter tasks in columns
filterTasks() { ... }

// Sort tasks by date and priority
sortTasks(tasks: Task[]): Task[] { ... }
```

---

## 🎨 HTML Structure

### Dynamic Columns Loop
```html
<div *ngFor="let column of columns" 
     [id]="column.id"
     cdkDropList
     [cdkDropListConnectedTo]="getDropListIds()">
  
  <!-- Column Header -->
  <div class="column-header">
    <h3>{{ column.title }}</h3>
    <span class="column-count">{{ column.tasks.length }}</span>
    <button (click)="deleteColumn(column.id)">✕</button>
  </div>
  
  <!-- Tasks in Column -->
  <div *ngFor="let task of column.tasks" 
       cdkDrag
       [cdkDragData]="task">
    <!-- Task card content -->
  </div>
  
  <!-- Empty State -->
  <div *ngIf="column.tasks.length === 0" class="empty-column">
    <p>No tasks</p>
  </div>
</div>
```

### Add Column Modal
```html
<div class="modal" *ngIf="showColumnModal">
  <div class="modal-content">
    <h2>Add New Column</h2>
    <input [(ngModel)]="newColumnName" 
           placeholder="Column name"
           (keydown.enter)="addColumn()" />
    <div class="modal-actions">
      <button (click)="addColumn()">Add Column</button>
      <button (click)="closeColumnModal()">Cancel</button>
    </div>
  </div>
</div>
```

### Task Modal (with Column Selection)
```html
<div class="modal" *ngIf="showTaskModal">
  <div class="modal-content">
    <h2>{{ isEditMode ? 'Edit' : 'Add' }} Task</h2>
    
    <!-- Task Input Fields -->
    <input [(ngModel)]="taskForm.title" placeholder="Title" />
    <textarea [(ngModel)]="taskForm.description"></textarea>
    
    <!-- Column Selection -->
    <select [(ngModel)]="taskForm.columnId">
      <option *ngFor="let col of columns" [value]="col.id">
        {{ col.title }}
      </option>
    </select>
    
    <!-- Priority -->
    <select [(ngModel)]="taskForm.priority">
      <option value="low">Low</option>
      <option value="medium">Medium</option>
      <option value="high">High</option>
    </select>
    
    <!-- Date & Time -->
    <input type="date" [(ngModel)]="taskForm.dueDate" />
    <input type="time" [(ngModel)]="taskForm.dueTime" />
    
    <!-- Actions -->
    <div class="modal-actions">
      <button (click)="saveTask()">{{ isEditMode ? 'Update' : 'Create' }}</button>
      <button (click)="closeModal()">Cancel</button>
    </div>
  </div>
</div>
```

---

## 💾 localStorage Structure

### What Gets Saved
```javascript
// Key: 'kanban_columns'
// Value: JSON stringified array of Column objects
[
  {
    id: '1708xx...',
    title: 'To Do',
    tasks: []  // Empty - tasks stored separately
  },
  {
    id: '1708xx...',
    title: 'In Progress',
    tasks: []
  }
]

// Key: 'kanban_tasks'
// Value: JSON stringified array of Task objects
[
  {
    id: 17083924,
    title: 'Build form',
    description: 'Create login form',
    columnId: '1708xxx',  // References Column.id
    priority: 'high',
    dueDate: '2026-02-25',
    dueTime: '14:30'
  }
]

// Key: 'theme'
// Value: 'dark' or 'light'
'dark'
```

---

## 🎯 Data Flow

```
App Load (ngOnInit)
    ↓
Load from localStorage (loadColumnsAndTasks)
    ↓
Initialize if first time (3 default columns)
    ↓
Sync tasks to columns (syncTasksWithColumns)
    ↓
Render with *ngFor
    ↓
User Action (add task, drag, delete, etc.)
    ↓
Update allTasks array
    ↓
Save to localStorage (saveColumnsAndTasks)
    ↓
UI Updates automatically
```

---

## 🔄 Drag & Drop Logic

```typescript
onDrop(event: CdkDragDrop<Task[]>) {
  const Task = event.previousContainer.data[event.previousIndex];

  if (event.previousContainer === event.container) {
    // Same column: Reorder
    moveItemInArray(...)
  } else {
    // Different column: Move task
    transferArrayItem(
      event.previousContainer.data,
      event.container.data,
      event.previousIndex,
      event.currentIndex
    );
    
    // 🔑 Update task's columnId
    Task.columnId = event.container.id;
    
    // Update allTasks
    allTasks[index] = Task;
  }
  
  // Save changes
  saveColumnsAndTasks();
}
```

**Why this works:**
1. `event.container.id` = Target column ID
2. `columnId` tracks which column owns the task
3. Calling `saveColumnsAndTasks()` persists immediately
4. `getDropListIds()` connects all columns dynamically

---

## 🎨 CSS Classes Overview

### Structural Classes
- `.column` - Container for each column
- `.column-header` - Header section with title + buttons
- `.column-title` - Column name heading
- `.column-count` - Task badge showing count
- `.delete-column-btn` - Delete button (✕)
- `.empty-column` - "No tasks" message

### Modal Classes
- `.modal` - Overlay background
- `.modal-content` - Dialog box
- `.modal-input` - Text input fields
- `.modal-textarea` - Task description
- `.modal-actions` - Save/Cancel buttons

### Form Classes
- `.form-row` - Grid container (2 columns)
- `.form-group` - Individual field wrapper
- `.form-group label` - Field label
- `.form-group select` - Select dropdown
- `.form-group input` - Input field

### Button Classes
- `.btn` - Base button style
- `.new-btn` - "New Task" button
- `.add-column-btn` - "Add Column" button
- `.save-btn` - Save action
- `.cancel-btn` - Cancel action
- `.edit-btn` - Edit task button
- `.cross-btn` - Delete task button (✕)

### Task Classes
- `.task-card` - Individual task container
- `.task-header` - Title + Priority
- `.task-description` - Description text
- `.task-datetime` - Date/Time display
- `.task-actions` - Action buttons
- `.priority-badge` - Priority indicator
- `.priority-high/medium/low` - Priority colors

---

## ⚡ Performance Tips

1. **Single Source of Truth**: Keep tasks in `allTasks`, filter to columns
2. **Lazy Sorting**: Sort only after drops, not on every change
3. **Batch Updates**: Save to localStorage after complete operations
4. **Efficient Filtering**: Use `.filter()` only when needed
5. **Change Detection**: Rely on Angular's default strategy (works fine with CDK)

---

## 🧪 Test Cases

```typescript
// Test 1: Create column
openAddColumnModal()
newColumnName = "Testing"
addColumn()
// Expected: New column appears in board

// Test 2: Delete empty column
deleteColumn(columns[3].id)
// Expected: Column removed

// Test 3: Can't delete column with tasks
deleteColumn(columns[0].id)  // "To Do" has tasks
// Expected: Alert shown, column remains

// Test 4: Drag task between columns
onDrop(dragEvent)
// Expected: Task moves, columnId updates, saves to localStorage

// Test 5: Persist on refresh
// Create 5 tasks, add 2 columns, refresh page
// Expected: All data restored from localStorage

// Test 6: Search filters tasks
searchText = "bug"
filterTasks()
// Expected: Only matching tasks shown in all columns

// Test 7: Dark theme
toggleTheme()
// Expected: All dynamic elements styled correctly
```

---

## 🐛 Troubleshooting

### Issue: Tasks disappearing after refresh
**Solution:** Check `saveColumnsAndTasks()` is called after every change

### Issue: Can't drag tasks between columns
**Solution:** Verify `getDropListIds()` returns all column IDs

### Issue: New column doesn't appear
**Solution:** Ensure `*ngFor="let column of columns"` in template

### Issue: Column count not updating
**Solution:** Called after adding/deleting tasks, check `filterTasks()`

### Issue: localStorage not working
**Solution:** Check browser DevTools → Application → localStorage

---

## 📚 Imports Required

```typescript
import { 
  Component, OnInit, ChangeDetectorRef, Renderer2, ViewEncapsulation 
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { 
  DragDropModule, CdkDragDrop, transferArrayItem, moveItemInArray 
} from '@angular/cdk/drag-drop';

// In component decorator
@Component({
  selector: 'app-root',
  imports: [FormsModule, CommonModule, DragDropModule],  // ✨ DragDropModule required
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
  encapsulation: ViewEncapsulation.None,
})
```

---

## ✅ Completion Checklist

- [x] Column interface created
- [x] Task interface updated with columnId
- [x] localStorage save/load logic
- [x] Add column modal + logic
- [x] Delete column logic
- [x] Drag & drop between dynamic columns
- [x] Task modal with column selection
- [x] Dynamic ngFor rendering
- [x] Responsive CSS styling
- [x] Dark theme support
- [x] Empty state messaging
- [x] Task counting per column
- [x] Filter/Search functionality
- [x] Documentation

---

**Ready to use!** 🚀 Your dynamic Kanban board is production-ready.
