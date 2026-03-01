# Testing Guide - Dynamic Kanban Board

## ✅ Comprehensive Testing Checklist

This guide ensures every feature of the dynamic Kanban board works correctly.

---

## 🧪 Unit Tests (Manual)

### **TEST 1: Application Load & Initialization**

#### Scenario 1a: First Time Users
```
Steps:
1. Clear browser cache + localStorage
2. Start app: npm start
3. Navigate to http://localhost:4200

Expected Results:
✅ Page loads without errors
✅ 3 default columns visible: "To Do", "In Progress", "Done"
✅ Each column is empty
✅ "Add Column" button visible in header
✅ "+ New Task" button visible in header
✅ Search box visible
✅ Theme toggle visible
✅ Footer shows: "Columns: 3", "Total Tasks: 0"
```

#### Scenario 1b: Returning Users
```
Steps:
1. Run app again without clearing storage
2. Refresh page (F5)

Expected Results:
✅ Previously created columns appear
✅ Previously created tasks appear in correct columns
✅ Theme preference restored
✅ Exact same state as before refresh
```

---

### **TEST 2: Create Tasks**

#### Scenario 2a: Basic Task Creation
```
Steps:
1. Click "+ New Task" button
2. Fill in:
   - Title: "Write documentation"
   - Description: "Create API docs"
   - Column: "To Do"
   - Priority: "High"
3. Leave date/time empty
4. Click "Create"

Expected Results:
✅ Modal closes
✅ Task appears in "To Do" column
✅ Shows correct title and priority badge
✅ No date/time info displayed (left empty)
✅ Footer updates: "Total Tasks: 1"
✅ Data saved to localStorage
```

#### Scenario 2b: Task with Due Date
```
Steps:
1. Click "+ New Task"
2. Fill:
   - Title: "Deploy to production"
   - Description: "Push to live server"
   - Column: "Done"
   - Priority: "Medium"
   - Due Date: 2026-02-25
   - Due Time: 15:00
3. Click "Create"

Expected Results:
✅ Task appears in "Done" column
✅ Shows "📅 2026-02-25"
✅ Shows "🕐 15:00"
✅ Shows relative date (e.g., "in 5 days")
✅ Date/priority sorting applied
```

#### Scenario 2c: Task in Custom Column
```
steps:
1. Create custom "Code Review" column
2. Click "+ New Task"
3. Select "Code Review" from column dropdown
4. Add task
5. Click "Create"

Expected Results:
✅ Task appears in "Code Review" column
✅ Not in other columns
✅ columnId correctly set to "code-review" ID
```

---

### **TEST 3: Edit Tasks**

#### Scenario 3a: Basic Edit
```
Steps:
1. Create a task
2. Click "Edit" button on task
3. Change title: "Write docs" → "Update documentation"
4. Click "Update"

Expected Results:
✅ Modal closes
✅ Task title updated in column
✅ Changes saved to localStorage
```

#### Scenario 3b: Change Task Column
```
Steps:
1. Create task in "To Do"
2. Click "Edit"
3. Change Column from "To Do" → "In Progress"
4. Click "Update"

Expected Results:
✅ Task disappears from "To Do" column
✅ Task appears in "In Progress" column
✅ Column count badges update
✅ When page refreshes: task still in "In Progress"
```

#### Scenario 3c: Modify Date & Time
```
Steps:
1. Edit a task
2. Add due date: 2026-03-01
3. Add due time: 10:30
4. Click "Update"

Expected Results:
✅ Task shows "📅 2026-03-01" and "🕐 10:30"
✅ Relative date appears (e.g., "in 9 days")
✅ Task re-sorted by date
```

---

### **TEST 4: Delete Tasks**

#### Scenario 4a: Delete Single Task
```
Steps:
1. Create 2 tasks in "To Do"
2. Click ✕ on one task

Expected Results:
✅ Task removed from column
✅ Other task remains
✅ Column count decreases
✅ Total count decreases
✅ FooterUpdates
✅ localStorage updated
```

#### Scenario 4b: Delete All Tasks in Column
```
Steps:
1. Create 1 task in "In Progress"
2. Click ✕
3. Click ✕ on the column header

Expected Results:
✅ Task deleted
✅ Column becomes empty
✅ Shows "No tasks" message
✅ Column delete button (✕) shows on header
✅ Column can now be deleted
```

---

### **TEST 5: Drag & Drop**

#### Scenario 5a: Drag Within Same Column
```
Steps:
1. Create 3 tasks in "To Do" column with names: A, B, C
2. Drag task B
3. Drop it between A and C

Expected Results:
✅ Task B appears in new position
✅ Visual feedback during drag
✅ Smooth animation
✅ Order persists in localStorage
✅ Drag preview follows cursor
```

#### Scenario 5b: Drag Between Columns
```
Steps:
1. Task A in "To Do", Task B in "In Progress"
2. Drag Task A from "To Do"
3. Drop into "In Progress" column

Expected Results:
✅ Task A disappears from "To Do"
✅ Task A appears in "In Progress"
✅ Column count badges update
✅ columnId automatically updated
✅ Smooth animation
✅ Data saved to localStorage
✅ On refresh: task still in "In Progress"
```

#### Scenario 5c: Drag to Custom Column
```
Steps:
1. Create custom column "Backlog"
2. Task in "To Do"
3. Drag to "Backlog"

Expected Results:
✅ Task moves to "Backlog"
✅ Works same as built-in columns
✅ Fully functional
✅ Persists correctly
```

#### Scenario 5d: Drag with Sorting
```
Setup:
- Task 1: Due 2026-03-01, Priority High
- Task 2: Due 2026-03-05, Priority Low
- Task 3: Due 2026-02-28, Priority Medium

Steps:
1. All tasks in "To Do"
2. Drag Task 1 within column
3. Drop it

Expected Results:
✅ Tasks re-sort by date (soonest first)
✅ Final order: Task 3 → Task 1 → Task 2
✅ Order persists
✅ Sorting happens automatically
```

---

### **TEST 6: Add Columns**

#### Scenario 6a: Create New Column
```
Steps:
1. Click "+ Add Column" button
2. Enter: "Code Review"
3. Click "Add Column"

Expected Results:
✅ Modal closes
✅ New column appears at end of board
✅ Shows "Code Review" title
✅ Shows "0" task count
✅ Shows "No tasks" message
✅ Footer updates: "Columns: 4"
✅ Data saved to localStorage
✅ On refresh: column still there
```

#### Scenario 6b: Create Multiple Columns
```
Steps:
1. Add "Testing"
2. Add "QA"
3. Add "Staging"
4. Add "Production"

Expected Results:
✅ All 4 new columns appear
✅ Plus original 3 = 7 total columns
✅ Footer shows "Columns: 7"
✅ All columns functional (drag into them)
✅ All created at same time work
```

#### Scenario 6c: Column Naming Edge Cases
```
Test Cases:
1. Name: "  Review  " (spaces)
   Expected: Spaces trimmed, shows "Review"

2. Name: "My-Custom-Column"
   Expected: Special chars allowed, works fine

3. Name: "Column with very long name for testing"
   Expected: Long names work, styling adjusts

4. Name: "" (empty)
   Expected: Clicking "Add" does nothing (validation)

5. Name: "To Do" (duplicate)
   Expected: Allowed (2 columns can have same name, different IDs)
```

---

### **TEST 7: Delete Columns**

#### Scenario 7a: Delete Empty Column
```
Steps:
1. Create "Backlog" column (empty)
2. Click ✕ on column header

Expected Results:
✅ Column deleted
✅ Disappears from board
✅ Footer updates: "Columns: 7" → "Columns: 6"
✅ Data saved to localStorage
✅ On refresh: column gone
```

#### Scenario 7b: Try to Delete Column with Tasks
```
Steps:
1. Create "Review" column
2. Add 2 tasks to it
3. Click ✕ on column header

Expected Results:
✅ Alert shows: "Cannot delete 'Review' - it still contains 2 task(s)."
✅ Column NOT deleted
✅ Column still visible
✅ Tasks still there
✅ Alert can be dismissed
```

#### Scenario 7c: Empty Column, Then Delete
```
Steps:
1. "Review" column has 2 tasks
2. Move all tasks to other columns
3. Click ✕ on "Review"

Expected Results:
✅ Since no tasks, delete succeeds
✅ Column removed
✅ Alert NOT shown
```

#### Scenario 7d: Cannot Delete Only Column
```
Setup: Only 1 column left ("To Do")
Steps:
1. Try to click ✕ on "To Do"

Expected Results:
✅ Delete button NOT visible (disabled)
✅ *ngIf condition: columns.length > 1
✅ User cannot delete last column
```

---

### **TEST 8: Search & Filter**

#### Scenario 8a: Search by Title
```
Steps:
1. Create tasks:
   - "Build API"
   - "Write tests"
   - "Deploy app"
2. Search: "api"

Expected Results:
✅ Only "Build API" visible
✅ Other tasks hidden in all columns
✅ Column count updates: shows only matching
✅ "No tasks" message for empty columns
```

#### Scenario 8b: Search by Description
```
Steps:
1. Task: "Setup" with description "Configure database"
2. Search: "database"

Expected Results:
✅ Task appears (matched in description)
✅ Works same as title search
```

#### Scenario 8c: Clear Search
```
Steps:
1. Search: "deploy"
2. Click search box
3. Clear text
4. Click somewhere

Expected Results:
✅ All tasks reappear
✅ All columns show all their tasks
✅ No tasks hidden
```

#### Scenario 8d: Case Insensitive
```
Steps:
1. Search: "API"
2. Then search: "api"
3. Then search: "Api"

Expected Results:
✅ All find same results
✅ Case doesn't matter
```

#### Scenario 8e: No Results
```
Steps:
1. Search: "xyz123nonexistent"

Expected Results:
✅ All columns show "No tasks"
✅ Columns still visible
✅ Can clear search to restore
```

---

### **TEST 9: Task Sorting**

#### Scenario 9a: Sort by Due Date
```
Setup Tasks:
- Task 1: Due 2026-02-28
- Task 2: Due 2026-03-01
- Task 3: Due 2026-02-25

Steps:
1. Add all to "To Do"
2. Check order

Expected Results:
✅ Order: Task 3 → Task 1 → Task 2 (earliest first)
✅ Automatically sorted on add
```

#### Scenario 9b: Sort by Priority
```
Setup Tasks (same due date):
- Task A: Priority "Low"
- Task B: Priority "High"
- Task C: Priority "Medium"

Steps:
1. Add all same date
2. Check order

Expected Results:
✅ Order: Task B (High) → Task C (Medium) → Task A (Low)
✅ High priority first
```

#### Scenario 9c: No Date Vs With Date
```
Setup:
- Task 1: No due date
- Task 2: Due 2026-03-01
- Task 3: No due date

Steps:
1. Add to column

Expected Results:
✅ Task 2 appears first (has date)
✅ Task 1 and 3 after (no date)
✅ Tasks without date sorted by priority
```

---

### **TEST 10: Theme Toggle**

#### Scenario 10a: Light to Dark
```
Steps:
1. Click 🌙 button
2. Observe changes

Expected Results:
✅ Dark background applied
✅ Text becomes light colored
✅ All elements visible and readable
✅ Buttons styled for dark theme
✅ Columns properly contrasted
✅ Modals formatted correctly
```

#### Scenario 10b: Dark to Light
```
Steps:
1. In dark theme, click 🌙 button

Expected Results:
✅ Light background restored
✅ Text becomes dark
✅ Original colors restored
✅ All elements visible
```

#### Scenario 10c: Theme Persists
```
Steps:
1. Switch to dark theme
2. Refresh page

Expected Results:
✅ Dark theme still active
✅ localStorage['theme'] = 'dark'
✅ User preference remembered
```

#### Scenario 10d: Dark Theme with Modals
```
Steps:
1. Set dark theme
2. Click "+ New Task"
3. Observe modal

Expected Results:
✅ Modal background dark
✅ Input fields styled for dark
✅ Text visible
✅ Buttons styled correctly
✅ No contrast issues
```

---

### **TEST 11: Responsive Design**

#### Scenario 11a: Desktop (1920x1080)
```
Steps:
1. Resize browser to 1920x1080
2. Add 5 columns
3. Add tasks to each

Expected Results:
✅ All columns visible
✅ No horizontal scroll
✅ No elements overflow
✅ Layout looks clean
✅ Buttons accessible
```

#### Scenario 11b: Tablet (768x1024)
```
Steps:
1. Resize to 768x1024
2. Try main operations

Expected Results:
✅ Columns stack properly
✅ Can scroll horizontally through columns
✅ Buttons still clickable
✅ Modals fit screen
✅ Touch-friendly spacing
```

#### Scenario 11c: Mobile (375x667)
```
Steps:
1. Resize to mobile size
2. Test all features

Expected Results:
✅ Header stacks
✅ Logo appears smaller
✅ Buttons full width
✅ Columns scroll vertically
✅ Tasks readable
✅ Modals full screen or centered
```

---

### **TEST 12: Data Persistence**

#### Scenario 12a: Persistence Across Sessions
```
Steps:
1. Create 3 columns: "A", "B", "C"
2. Create 5 tasks
3. Arrange tasks: 2 in A, 2 in B, 1 in C
4. Close browser completely
5. Reopen
6. Navigate to app

Expected Results:
✅ All 3 columns visible
✅ All 5 tasks in correct positions
✅ Exact same layout
✅ localStorage intact
```

#### Scenario 12b: Partial Data Loss Recovery
```
Steps:
1. Create 10 tasks and custom columns
2. Manually delete localStorage['kanban_columns']
   (Keep tasks but lose column structure)
3. Refresh

Expected Results:
✅ App doesn't crash
✅ Falls back to default columns
✅ Or shows error gracefully
```

#### Scenario 12c: localStorage Size
```
Steps:
1. Check current storage size:
   Object.keys(localStorage)
     .map(k => localStorage[k].length)
     .reduce((a,b) => a+b, 0)

Expected Results:
✅ Less than 5MB (browser limit)
✅ Typical: 50KB - 500KB for normal usage
✅ Plenty of room for 1000+ tasks
```

---

### **TEST 13: Performance**

#### Scenario 13a: Many Columns
```
Steps:
1. Create 20 custom columns
2. Add 10 tasks to each (200 total)
3. Try to drag a task

Expected Results:
✅ No lag
✅ Smooth scrolling
✅ Drag and drop responsive
✅ No console errors
✅ Page still responsive
```

#### Scenario 13b: Large Column
```
Steps:
1. Create 1 column
2. Add 100 tasks to it
3. Scroll through tasks
4. Search for a task

Expected Results:
✅ All tasks render
✅ Scrolling smooth
✅ Search instant
✅ No performance lag
```

#### Scenario 13c: Search Performance
```
Steps:
1. Create 500 tasks
2. Type in search box

Expected Results:
✅ Filtering instant
✅ No lag as you type
✅ Results update immediately
```

---

### **TEST 14: Modal Dialogs**

#### Scenario 14a: Task Modal Interaction
```
Steps:
1. Click "+ New Task"
2. Type task details
3. Click outside modal
4. Content still there?
5. Click Cancel

Expected Results:
✅ Modal opens
✅ Focus in first input
✅ Clicking outside: modal stays (not closable)
✅ Click "Cancel": Modal closes, data discarded
✅ Click outside: Modal does NOT close
```

#### Scenario 14b: Column Modal Interaction
```
Steps:
1. Click "+ Add Column"
2. Type column name
3. Press Enter

Expected Results:
✅ Modal closes
✅ Column created
✅ Enter key triggers creation
```

#### Scenario 14c: Modal on Mobile
```
Steps:
1. Resize to mobile
2. Click "+ New Task"
3. Try to fill forms

Expected Results:
✅ Modal full screen
✅ Can see all inputs
✅ Can scroll if needed
✅ Keyboard doesn't cover inputs
✅ Accessible and usable
```

---

## 🔍 Integration Tests

### **TEST 15: Complex Workflow**

```
Scenario: Complete Project Lifecycle

1. Initialize App
   ✅ Load with defaults

2. Create Columns
   ✅ Add "Planning"
   ✅ Add "Development"
   ✅ Add "Testing"
   ✅ Add "Deployed"

3. Add Tasks (Multi-create)
   ✅ Create Task 1: Planning column, high priority, due 2026-02-28
   ✅ Create Task 2: Development, medium, due 2026-03-01
   ✅ Create Task 3: Testing, low, due 2026-03-02

4. Organize Workflow
   ✅ Move Task 1 from Planning → Development
   ✅ Move Task 2 from Development → Testing
   ✅ Verify Task 3 still in Testing

5. Edit and Update
   ✅ Edit Task 2: Change priority to High
   ✅ Verify sorting updates
   ✅ Add due date to Task 3

6. Search and Filter
   ✅ Search "Task 2": Only shows Task 2
   ✅ Clear search: All visible

7. Final Organization
   ✅ Move Task 2 → Deployed
   ✅ Delete completed task from Deployed
   ✅ Verify other tasks still there

8. Data Validation
   ✅ Refresh page
   ✅ Everything still there
   ✅ Layout preserved
   ✅ Sorting intact

9. Theme & Styling
   ✅ Switch to dark theme
   ✅ Verify all elements visible
   ✅ Switch back to light
   ✅ Theme persists after refresh

10. Clean Up
    ✅ Delete empty "Planning" column
    ✅ Delete "Testing" column tasks, then column
    ✅ Keep "Development" and "Deployed"
    ✅ Save final state

Result: ✅ All workflows functional, data persisted, no errors
```

---

## ⚠️ Edge Cases & Error Handling

### **TEST 16: Error Scenarios**

```
Scenario 1: Empty Inputs
✅ Try to create task with empty title: not allowed
✅ Try to create column with empty name: not allowed
✅ Try to create task without selecting column: show alert

Scenario 2: localStorage Issues
✅ localStorage full: gracefully handle
✅ localStorage disabled: warn user
✅ Corrupted data: recover with defaults

Scenario 3: Network (if backend added)
✅ Slow network: show loading indicator
✅ Failed request: show error message
✅ Retry logic: allow user to retry

Scenario 4: Browser Compatibility
✅ localStorage available: use it
✅ localStorage unavailable: session only
✅ No JSON support: won't happen (modern browsers)
```

---

## 📋 Test Results Log

Use this template to document your testing:

```
Date: ___________
Tester: ___________
Browser: ___________
OS: ___________

Test Results:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Feature: Create Tasks
Test 1: Basic creation ✅ / ❌
Test 2: With dates ✅ / ❌
Test 3: Custom columns ✅ / ❌
Issues: ____________

Feature: Drag & Drop
Test 1: Same column ✅ / ❌
Test 2: Between columns ✅ / ❌
Test 3: Sorting works ✅ / ❌
Issues: ____________

Feature: Columns
Test 1: Add column ✅ / ❌
Test 2: Delete column ✅ / ❌
Test 3: Validation ✅ / ❌
Issues: ____________

Feature: Persistence
Test 1: localStorage save ✅ / ❌
Test 2: Refresh restore ✅ / ❌
Test 3: Theme persist ✅ / ❌
Issues: ____________

Overall Status: ✅ PASS / ⚠️ WITH ISSUES / ❌ FAIL

Notes: _________________________
```

---

## ✅ Sign-Off

When all tests pass:

- [ ] Functionality complete
- [ ] No console errors
- [ ] No browser warnings
- [ ] localStorage working
- [ ] Responsive on all devices
- [ ] Dark theme working
- [ ] All features tested
- [ ] Performance acceptable
- [ ] Ready for production

**Status: ✅ READY FOR DEPLOYMENT**

