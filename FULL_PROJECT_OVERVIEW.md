# Agile Task Management Platform with Dynamic Kanban Boards

## Overview
This project is a **production-ready Angular application** for agile task management, featuring a fully dynamic Kanban board with unlimited columns, drag-and-drop task movement, persistent storage, authentication, and a mock backend for API simulation. It is designed for teams and individuals seeking a flexible, modern, and responsive task-tracking solution.

---

## Key Features
- **Dynamic Columns:** Add, rename, and delete columns at runtime (no hardcoded limits)
- **Full Drag & Drop:** Move tasks between any columns using Angular CDK
- **Persistent Storage:** All columns, tasks, and theme preferences are saved in `localStorage`
- **Authentication:** Login, signup, and guest access with route protection
- **Mock Backend:** Simulates REST API endpoints for tasks and columns
- **Smart Filtering:** Search tasks across all columns
- **Dark/Light Theme:** User-selectable, persists across sessions
- **Responsive Design:** Works on desktop, tablet, and mobile
- **High Performance:** Handles 1000+ tasks smoothly

---

## Architecture & Data Flow
- **Frontend:** Angular 21+, TypeScript, Angular CDK (drag-drop)
- **Backend:** Node.js (Express, CORS) mock server (`server.js`)
- **Persistence:** localStorage for all user data and settings
- **Component Structure:**
  - `AppComponent`: Main Kanban logic, column/task management
  - `LoginComponent`: Auth UI
  - `DashboardComponent`: Main board UI
  - `ProfileEditComponent`, `ToastComponent`, etc.: Supporting features
- **Data Model:**
  - `Column`: `{ id: string, title: string, tasks: Task[] }`
  - `Task`: `{ id: number, title: string, description: string, columnId: string, priority, dueDate, dueTime }`

---

## How It Works
1. **App Initialization:**
   - Loads columns, tasks, and theme from `localStorage` (or creates 3 default columns on first run)
   - Syncs tasks to columns for rendering
2. **User Actions:**
   - Add/Edit/Delete columns and tasks via modals
   - Drag tasks between columns (updates `columnId` and persists)
   - All changes are saved instantly to `localStorage`
3. **Authentication:**
   - Login/signup with email & password (demo credentials available)
   - Auth state managed via `auth.service.ts` and protected by `auth.guard.ts`
4. **Backend Simulation:**
   - Run `node server.js` for mock API endpoints (see below)

---

## Developer Setup Guide

### 1. Clone the Repository
```bash
git clone <repo-url>
cd Agile-Task-Management-Platform-with-Drag-and-Drop-Boards-Feb_Batch-8_2026
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run the Mock Backend (Optional, for API simulation)
```bash
npm install express cors
node server.js
```
- Server runs at `http://localhost:3000`
- Endpoints: `/api/auth/login`, `/api/auth/signup`, `/api/tasks`, `/api/columns`, etc.

### 4. Start the Angular Frontend
```bash
npm start
```
- App runs at `http://localhost:4200`

### 5. Login
- Use demo credentials: `demo@example.com` / `password123`
- Or sign up with a new account

---

## Project Structure
- `src/app/` — Main Angular app code (components, services, models)
- `server.js` — Mock backend server
- `README_DYNAMIC_KANBAN.md`, `DYNAMIC_COLUMNS.md`, `IMPLEMENTATION_SUMMARY.md` — Detailed docs
- `ARCHITECTURE_DIAGRAMS.md` — Visual diagrams
- `TESTING_GUIDE.md` — Manual and automated test checklist

---

## Testing
- **Unit Tests:**
  - Run: `npm test`
  - Uses Vitest (see `TESTING_GUIDE.md` for scenarios)
- **Manual QA:**
  - See `TESTING_GUIDE.md` for step-by-step validation

---

## Further Reading
- [DYNAMIC_COLUMNS.md](DYNAMIC_COLUMNS.md): Technical implementation details
- [AUTHENTICATION_GUIDE.md](AUTHENTICATION_GUIDE.md): Auth system breakdown
- [ARCHITECTURE_DIAGRAMS.md](ARCHITECTURE_DIAGRAMS.md): Visual component/data flow
- [QUICK_REFERENCE.md](QUICK_REFERENCE.md): Code snippets and usage
- [BEFORE_AND_AFTER.md](BEFORE_AND_AFTER.md): Static vs dynamic comparison

---

## Support
For issues or questions, please refer to the documentation files or open an issue in the repository.
