import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'done';
  boardId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data: T;
  timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private apiUrl = 'http://localhost:3000/api/tasks';
  private columnsUrl = 'http://localhost:3000/api/columns';

  constructor(private http: HttpClient) {}

  /**
   * Create a new task
   */
  createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Observable<ApiResponse<Task>> {
    return this.http.post<ApiResponse<Task>>(this.apiUrl, task);
  }

  /**
   * Get all tasks
   */
  getTasks(boardId?: string): Observable<ApiResponse<Task[]>> {
    const url = boardId ? `${this.apiUrl}?boardId=${boardId}` : this.apiUrl;
    return this.http.get<ApiResponse<Task[]>>(url);
  }

  /**
   * Get a single task by ID
   */
  getTask(taskId: string): Observable<ApiResponse<Task>> {
    return this.http.get<ApiResponse<Task>>(`${this.apiUrl}/${taskId}`);
  }

  /**
   * Update an existing task
   */
  updateTask(taskId: string, updates: Partial<Task>): Observable<ApiResponse<Task>> {
    return this.http.put<ApiResponse<Task>>(`${this.apiUrl}/${taskId}`, updates);
  }

  /**
   * Delete a task
   */
  deleteTask(taskId: string): Observable<ApiResponse<{ id: string }>> {
    return this.http.delete<ApiResponse<{ id: string }>>(`${this.apiUrl}/${taskId}`);
  }

  /**
   * Update task status (move between columns)
   */
  updateTaskStatus(taskId: string, status: Task['status']): Observable<ApiResponse<Task>> {
    return this.updateTask(taskId, { status });
  }

  /**
   * Get tasks by status
   */
  getTasksByStatus(status: Task['status']): Observable<ApiResponse<Task[]>> {
    return this.http.get<ApiResponse<Task[]>>(`${this.apiUrl}?status=${status}`);
  }

  /**
   * Create a new column
   */
  createColumn(columnData: { id: string; title: string }): Observable<ApiResponse<{ id: string; title: string }>> {
    return this.http.post<ApiResponse<{ id: string; title: string }>>(this.columnsUrl, columnData);
  }

  /**
   * Update a column
   */
  updateColumn(columnId: string, updates: { title: string }): Observable<ApiResponse<{ id: string; title: string }>> {
    return this.http.put<ApiResponse<{ id: string; title: string }>>(`${this.columnsUrl}/${columnId}`, updates);
  }

  /**
   * Delete a column
   */
  deleteColumn(columnId: string): Observable<ApiResponse<{ id: string }>> {
    return this.http.delete<ApiResponse<{ id: string }>>(`${this.columnsUrl}/${columnId}`);
  }
}
