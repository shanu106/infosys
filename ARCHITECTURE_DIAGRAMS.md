# Architecture & Data Flow Diagrams

## 🏗️ Component Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    Angular Component                             │
│                   AppComponent ngOnInit                          │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│            Load Columns & Tasks from localStorage                │
│                  loadColumnsAndTasks()                           │
└────────────────────────────┬────────────────────────────────────┘
                             │
                ┌────────────┴────────────┐
                ▼                         ▼
    ┌──────────────────────┐   ┌──────────────────────┐
    │  Data in localStorage?│   │  First Time? (No)   │
    └──────────────────────┘   └──────────────────────┘
         (YES)                           (NO)
          │                               │
          ▼                               ▼
    ┌──────────────────────┐   ┌──────────────────────┐
    │  Load JSON from      │   │  Create 3 default    │
    │  - kanban_columns    │   │  columns:            │
    │  - kanban_tasks      │   │  - To Do             │
    │  - theme             │   │  - In Progress       │
    └──────────┬───────────┘   │  - Done              │
               │               └──────────┬───────────┘
               │                          │
               └────────────┬─────────────┘
                            ▼
    ┌─────────────────────────────────────┐
    │     Sync Tasks to Columns           │
    │   syncTasksWithColumns()            │
    │  Filter allTasks → column.tasks     │
    └────────────┬────────────────────────┘
                 ▼
    ┌─────────────────────────────────────┐
    │   Component Ready - Render View     │
    │   *ngFor columns → Display Board    │
    └─────────────────────────────────────┘
```

---

## 📊 Data Structure Relationships

```
┌──────────────────────────────────────────────────────────────┐
│                    AppComponent State                         │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  ❶ columns[] Array                                            │
│  ┌───────────────────────────────────────────────────────┐   │
│  │ Column {                                               │   │
│  │   id: "todo"                                           │   │
│  │   title: "To Do"                                       │   │
│  │   tasks: [Task, Task, ...]  ◄────────┐               │   │
│  │ }                                    │               │   │
│  │                                      │               │   │
│  │ Column {                             │               │   │
│  │   id: "inprogress"                   │               │   │
│  │   title: "In Progress"               │               │   │
│  │   tasks: [Task, Task, ...]  ◄────────┼───┐           │   │
│  │ }                                    │   │           │   │
│  │                                      │   │           │   │
│  │ Column {                             │   │           │   │
│  │   id: "custom-123"                   │   │           │   │
│  │   title: "Code Review"               │   │           │   │
│  │   tasks: [Task]  ◄────────────────────┼───┼───┐     │   │
│  │ }                                    │   │   │     │   │
│  └───────────────────────────────────────────────┼─────┴───┘
│                                                  │
│  ❷ allTasks[] Array (Master List)              │
│  ┌───────────────────────────────────────┐    │
│  │ Task {                                │    │
│  │   id: 1708...,                        │    │
│  │   title: "Build API",                 │    │
│  │   columnId: "todo"  ◄──────────────────────┘
│  │   priority: "high",                   │    Column ownership
│  │   ...                                 │    via columnId
│  │ }                                     │
│  │                                       │
│  │ Task {                                │
│  │   id: 1708...,                        │
│  │   title: "Write tests",               │
│  │   columnId: "inprogress"  ◄───────────────┐
│  │   priority: "medium",                 │    │
│  │   ...                                 │    │
│  │ }                                     │
│  │                                       │
│  │ Task {                                │
│  │   id: 1708...,                        │
│  │   title: "Code review",               │
│  │   columnId: "custom-123"  ◄───────────────┐
│  │   priority: "low",                    │    │
│  │   ...                                 │
│  │ }                                     │
│  └───────────────────────────────────────┘
│                                           │
│  ▲ Column.tasks arrays are FILTERED      │
│  │ from allTasks by columnId match        │
│  └───────────────────────────────────────┘
└──────────────────────────────────────────────────────────────┘
```

---

## 🔄 User Interaction Flow

```
START: User interacts with Board
│
├─► Click "+ New Task"
│   │
│   ├─► openAddTaskModal()
│   ├─► showTaskModal = true
│   └─► Forms appear
│       │
│       ├─── User fills: title, description, column, priority, dates
│       │
│       └─► Click "Create"
│           │
│           ├─► saveTask()
│           ├─► allTasks.push(newTask)
│           ├─► saveColumnsAndTasks() ──► localStorage
│           ├─► filterTasks() ────────────► Update column.tasks
│           ├─► closeModal()
│           └─► UI Updates automatically (change detection)
│
├─► Drag Task from Column A to Column B
│   │
│   ├─► cdkDrag captures drag event
│   ├─► User drops in Column B
│   │
│   └─► onDrop(event)
│       │
│       ├─► transferArrayItem() - Move in arrays
│       ├─► droppedTask.columnId = event.container.id
│       ├─► Update allTasks
│       ├─► saveColumnsAndTasks() ──► localStorage
│       └─► sortTasks() ──► By date & priority
│
├─► Click "+ Add Column"
│   │
│   ├─► openAddColumnModal()
│   ├─► showColumnModal = true
│   └─► Modal appears
│       │
│       ├─── User enters: column name
│       │
│       └─► Click "Add"
│           │
│           ├─► addColumn()
│           ├─► columns.push(newColumn)
│           ├─► saveColumnsAndTasks() ──► localStorage
│           ├─► closeColumnModal()
│           └─► *ngFor re-renders (new column visible)
│
├─► Click ✕ on Column
│   │
│   ├─► deleteColumn(columnId)
│   │
│   └─► Check: Does column have tasks?
│       │
│       ├─ YES ──► Show alert: "Cannot delete, has tasks"
│       │
│       └─ NO ──► Remove column
│           │
│           ├─► columns.splice(index, 1)
│           ├─► saveColumnsAndTasks() ──► localStorage
│           └─► *ngFor re-renders (column gone)
│
├─► Click "Edit" on Task
│   │
│   ├─► editTask(task)
│   ├─► taskForm = {...task}
│   ├─► isEditMode = true
│   └─► Modal appears with data
│       │
│       ├─── User modifies fields
│       │
│       └─► Click "Update"
│           │
│           ├─► saveTask()
│           ├─► allTasks[index] = updatedTask
│           ├─► saveColumnsAndTasks() ──► localStorage
│           ├─► filterTasks() ──► Sync displays
│           └─► closeModal()
│
├─► Click ✕ on Task
│   │
│   ├─► deleteTask(task)
│   ├─► Remove from allTasks
│   ├─► saveColumnsAndTasks() ──► localStorage
│   └─► filterTasks() ──► Remove from column.tasks
│
├─► Type in Search Box
│   │
│   ├─► Input triggers (input) event
│   ├─► filterTasks()
│   │
│   └─► For each column:
│       │
│       └─► Filter allTasks
│           ├─► Match: columnId AND searchText
│           └─► Update column.tasks array
│
├─► Click 🌙 Theme Toggle
│   │
│   ├─► toggleTheme()
│   ├─► isDarkTheme = !isDarkTheme
│   ├─► Add/remove "dark-theme" class
│   ├─► localStorage.setItem('theme', 'dark'/'light')
│   └─► CSS updates (global styles)
│
└─► Refresh Page (F5)
    │
    └─► ngOnInit() again
        │
        ├─► loadColumnsAndTasks()
        ├─► Retrieve from localStorage
        ├─► Restore columns[]
        ├─► Restore allTasks[]
        ├─► syncTasksWithColumns()
        ├─► Restore theme
        └─► Board looks exactly as before ✅
```

---

## localStorage Persistence Pattern

```
┌────────────────────────────────────────────────────────┐
│          User Action or App Change                     │
│     (Add/Edit/Delete Task or Column)                  │
└─────────────────────┬──────────────────────────────────┘
                      │
                      ▼
┌────────────────────────────────────────────────────────┐
│   Update Component State (allTasks, columns)           │
│     ├─ allTasks[] array modified                       │
│     └─ columns[] array modified                        │
└─────────────────────┬──────────────────────────────────┘
                      │
                      ▼
┌────────────────────────────────────────────────────────┐
│      saveColumnsAndTasks()                             │
│                                                        │
│  localStorage.setItem('kanban_columns',               │
│    JSON.stringify(this.columns)                        │
│  )                                                     │
│                                                        │
│  localStorage.setItem('kanban_tasks',                 │
│    JSON.stringify(this.allTasks)                       │
│  )                                                     │
└─────────────────────┬──────────────────────────────────┘
                      │
                      ▼
┌────────────────────────────────────────────────────────┐
│   Browser's localStorage Database                      │
│  ┌──────────────────────────────────────────────────┐  │
│  │ {                                                │  │
│  │   'kanban_columns': '[{...}, {...}]',           │  │
│  │   'kanban_tasks': '[{...}, {...}]',             │  │
│  │   'theme': 'dark'                               │  │
│  │ }                                                │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────┘
                      │
              ┌───────┴────────┐
              ▼                ▼
    ┌──────────────────┐  ┌────────────────┐
    │  Browser/Tab     │  │  Next Session  │
    │  Remembers State │  │                │
    │  (Current View)  │  │  App Loads     │
    │                  │  │  Restores from │
    │                  │  │  localStorage  │
    └──────────────────┘  └────────────────┘
```

---

## 🎨 Template Rendering Flow

```
Virtual DOM (Angular)
│
├─► *ngFor let column of columns
│   │
│   ├─► Loop iteration 1: Column { id: 'todo', ... }
│   │   │
│   │   ├─► Render: <div id="todo" class="column">
│   │   │
│   │   ├─► Render Header:
│   │   │   ├─► <h3>{{ column.title }}</h3>  → "To Do"
│   │   │   ├─► <span>{{ column.tasks.length }}</span> → "5"
│   │   │   └─► <button (click)="deleteColumn(...)">✕</button>
│   │   │
│   │   ├─► *ngFor let task of column.tasks
│   │   │   │
│   │   │   ├─► Loop iteration 1: Task { id: 1708..., title: "Build..." }
│   │   │   │   │
│   │   │   │   ├─► Render: <div class="task-card" cdkDrag>
│   │   │   │   ├─► Show: {{ task.title }}, {{ task.priority }}
│   │   │   │   ├─► Show: {{ task.description }}
│   │   │   │   ├─► If task.dueDate/dueTime: Show {{ getDaysAgo(...) }}
│   │   │   │   ├─► Buttons: Edit, Delete
│   │   │   │   └─► </div>
│   │   │   │
│   │   │   └─► [repeat for each task...]
│   │   │
│   │   ├─► If column.tasks.length === 0:
│   │   │   └─► Render: <div class="empty-column">No tasks</div>
│   │   │
│   │   └─► </div>
│   │
│   └─► [repeat for each column...]
│
└─► *ngIf showTaskModal:
    │
    └─► Render Modal Overlay:
        ├─► <div class="modal"> (covers entire screen)
        │
        ├─► <div class="modal-content">
        │   │
        │   ├─► <h2>{{ isEditMode ? 'Edit' : 'Add' }} Task</h2>
        │   │
        │   ├─► Form Inputs:
        │   │   ├─► <input [(ngModel)]="taskForm.title">
        │   │   ├─► <textarea [(ngModel)]="taskForm.description">
        │   │   ├─► <select [(ngModel)]="taskForm.columnId">
        │   │   │       *ngFor let col of columns
        │   │   │       <option value="{{ col.id }}">{{ col.title }}</option>
        │   │   ├─► <select [(ngModel)]="taskForm.priority">
        │   │   ├─► <input type="date" [(ngModel)]="taskForm.dueDate">
        │   │   └─► <input type="time" [(ngModel)]="taskForm.dueTime">
        │   │
        │   ├─► Buttons:
        │   │   ├─► <button (click)="saveTask()">{{ isEditMode ? 'Update' : 'Create' }}</button>
        │   │   └─► <button (click)="closeModal()">Cancel</button>
        │   │
        │   └─► </div>
        │
        └─► </div>
```

---

## 🔄 Drag & Drop Flow Diagram

```
Mouse Down on Task (cdkDrag)
│
├─► CDK captures mouse position and creates preview
│
▼
Mouse Move (dragging)
│
├─► CDK updates preview position
├─► Highlights potential drop zones (cdkDropList)
│
▼
Mouse Over Drop Zone
│
├─► Container changes background color
├─► Calculates insertion point
│
▼
Mouse Release (drop)
│
├─► CDK fires cdkDropListDropped event
│
└─► Calls onDrop(event: CdkDragDrop<Task[]>)
    │
    ├─► Check: Same container or different?
    │
    ├─ SAME CONTAINER ──► moveItemInArray()
    │  │
    │  └─► Task reorders within array
    │      └─► Same columnId
    │
    └─ DIFFERENT CONTAINER ──► transferArrayItem()
       │
       ├─► Remove from source array
       ├─► Insert into target array
       ├─► Update droppedTask.columnId = event.container.id
       ├─► Update allTasks reference
       │
       └─► tasks: Task[] now different
           └─► Rendered in new column ✅
    
    ├─► sortTasks() ──► Sort each column
    │
    └─► saveColumnsAndTasks() ──► Persist to localStorage
```

---

## 📊 Task Filtering & Searching

```
User Types in Search Box
           │
           ▼
filterTasks() called
           │
           ├─► For each column in columns[]
           │   │
           │   └─► column.tasks = 
           │       │
           │       └─► allTasks.filter(task =>
           │           ├─► task.columnId === column.id  AND
           │           └─► taskMatchesSearch(task)
           │                  │
           │                  └─► searchText in title OR description
           │
           └─► Column.tasks arrays updated with matched tasks
               │
               └─► Template re-renders *ngFor with filtered results
```

---

## 🔀 State Synchronization

```
┌──────────────────────────────────────────────┐
│        Component State (In Memory)           │
├──────────────────────────────────────────────┤
│                                              │
│  allTasks: Task[] = [                        │
│    { id: 1, columnId: 'todo', ... },         │
│    { id: 2, columnId: 'review', ... },       │
│    { id: 3, columnId: 'todo', ... },         │
│    { id: 4, columnId: 'done', ... }          │
│  ]                                           │
│                                              │
│  columns: Column[] = [                       │
│    {                                          │
│      id: 'todo',                              │
│      title: 'To Do',                          │
│      tasks: [task1, task3]  ◄── Filtered    │
│    },                                        │
│    {                                          │
│      id: 'review',                            │
│      title: 'Code Review',                    │
│      tasks: [task2]  ◄── Filtered            │
│    },                                        │
│    {                                          │
│      id: 'done',                              │
│      title: 'Done',                           │
│      tasks: [task4]  ◄── Filtered            │
│    }                                         │
│  ]                                           │
│                                              │
└──────────────────────────────────────────────┘
    │
    │  Change to task or column
    │
    ▼
┌──────────────────────────────────────────────┐
│  Update allTasks, then sync columns          │
│                                              │
│  Example: Move task2 from 'review' to 'done' │
│  ├─► task2.columnId = 'done'                │
│  ├─► Call syncTasksWithColumns()            │
│  ├─► Recompute all column.tasks arrays      │
│  │   ├─► 'todo': [task1, task3]             │
│  │   ├─► 'review': [] (empty now)           │
│  │   └─► 'done': [task2, task4]             │
│  └─► saveColumnsAndTasks() ──► localStorage │
│                                              │
└──────────────────────────────────────────────┘
    │
    ▼
┌──────────────────────────────────────────────┐
│  Template detects changes → Re-renders       │
│  *ngFor columns reflects new tasks arrays    │
└──────────────────────────────────────────────┘
```

---

## 🎯 Method Call Sequence (Creating a Task)

```
1. User clicks "+ New Task"
   │
   ├─► openAddTaskModal(columnId?)
   │   ├─► isEditMode = false
   │   ├─► taskForm = { id: 0, columnId: 'todo', ... }
   │   └─► showTaskModal = true
   │
2. Modal appears (showTaskModal = true)
   │
3. User fills form and clicks "Create"
   │
   ├─► saveTask()
   │   ├─► Check: taskForm.columnId exists? YES
   │   ├─► isEditMode? NO → Add new task
   │   │   ├─► taskForm.id = Date.now()
   │   │   └─► allTasks.push({...taskForm})
   │   ├─► saveColumnsAndTasks()
   │   │   ├─► localStorage['kanban_tasks'] = JSON.stringify(allTasks)
   │   │   └─► localStorage['kanban_columns'] = JSON.stringify(columns)
   │   ├─► filterTasks()
   │   │   ├─► For 'todo' column:
   │   │   │   └─► column.tasks = allTasks.filter(t => t.columnId === 'todo')
   │   │   │       └─► Now includes new task ✅
   │   │   └─► For other columns: similar filtering
   │   ├─► closeModal()
   │   │   └─► showTaskModal = false
   │   │
   │   └─► Angular Change Detection
   │       └─► *ngFor let column of columns
   │           └─► *ngFor let task of column.tasks
   │               └─► New task appears in 'To Do' column ✅

4. Data persisted in localStorage
   
5. If user refreshes page → Data restored ✅
```

---

## 📈 Component Communication

```
┌──────────────────────────────────────────────────────────┐
│  Parent: AppComponent                                    │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  Properties:                                             │
│  ├─ columns: Column[]                                    │
│  ├─ allTasks: Task[]                                     │
│  ├─ showTaskModal: boolean                               │
│  ├─ showColumnModal: boolean                             │
│  └─ taskForm: Task                                       │
│                                                          │
│  Event Handlers (called from Template):                  │
│  ├─ openAddTaskModal()                                   │
│  ├─ saveTask()                                           │
│  ├─ editTask(task)                                       │
│ ├─ deleteTask(task)                                      │
│  ├─ openAddColumnModal()                                 │
│  ├─ addColumn()                                          │
│  ├─ deleteColumn(columnId)                               │
│  ├─ onDrop(event)                                        │
│  ├─ filterTasks()                                        │
│  ├─ toggleTheme()                                        │
│  └─ [Other utility methods]                              │
│                                                          │
└──────────────────────────────────────────────────────────┘
        ▲                      ▲
        │ Data Binding         │ Event Binding
        │ [(ngModel)]          │ (click), (cdkDropListDropped)
        │                      │
        │                      │
        └──────────────────────┘
                   │
        ┌──────────▼──────────┐
        │  Template (HTML)    │
        │                     │
        │  *ngFor columns     │
        │  *ngIf showModal    │
        │  *ngFor tasks       │
        │  cdkDrag/cdkDropList│
        │  [(ngModel)]        │
        │  (click)            │
        └─────────────────────┘
```

---

These diagrams show how the dynamic Kanban board architecture works at every level: from user interaction to data persistence. Each piece fits together to create a seamless, responsive experience. 🎯

