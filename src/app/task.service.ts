import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import axios from 'axios';

function handleAxiosError(err: any): never {
  if (err.response) {
    throw { error: err.response.data, status: err.response.status };
  }
  throw { error: { message: err.message || 'Network error' }, status: 0 };
}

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

  /**
   * Create a new task
   */
  createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Observable<ApiResponse<Task>> {
    return from(
      axios.post<ApiResponse<Task>>(this.apiUrl, task).then(res => res.data).catch(handleAxiosError)
    );
  }

  /**
   * Get all tasks
   */
  getTasks(boardId?: string): Observable<ApiResponse<Task[]>> {
    const url = boardId ? `${this.apiUrl}?boardId=${boardId}` : this.apiUrl;
    return from(
      axios.get<ApiResponse<Task[]>>(url).then(res => res.data).catch(handleAxiosError)
    );
  }

  /**
   * Get a single task by ID
   */
  getTask(taskId: string): Observable<ApiResponse<Task>> {
    return from(
      axios.get<ApiResponse<Task>>(`${this.apiUrl}/${taskId}`).then(res => res.data).catch(handleAxiosError)
    );
  }

  /**
   * Update an existing task
   */
  updateTask(taskId: string, updates: Partial<Task>): Observable<ApiResponse<Task>> {
    return from(
      axios.put<ApiResponse<Task>>(`${this.apiUrl}/${taskId}`, updates).then(res => res.data).catch(handleAxiosError)
    );
  }

  /**
   * Delete a task
   */
  deleteTask(taskId: string): Observable<ApiResponse<{ id: string }>> {
    return from(
      axios.delete<ApiResponse<{ id: string }>>(`${this.apiUrl}/${taskId}`).then(res => res.data).catch(handleAxiosError)
    );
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
    return from(
      axios.get<ApiResponse<Task[]>>(`${this.apiUrl}?status=${status}`).then(res => res.data).catch(handleAxiosError)
    );
  }

  /**
   * Create a new column
   */
  createColumn(columnData: { id: string; title: string }): Observable<ApiResponse<{ id: string; title: string }>> {
    return from(
      axios.post<ApiResponse<{ id: string; title: string }>>(this.columnsUrl, columnData).then(res => res.data).catch(handleAxiosError)
    );
  }

  /**
   * Update a column
   */
  updateColumn(columnId: string, updates: { title: string }): Observable<ApiResponse<{ id: string; title: string }>> {
    return from(
      axios.put<ApiResponse<{ id: string; title: string }>>(`${this.columnsUrl}/${columnId}`, updates).then(res => res.data).catch(handleAxiosError)
    );
  }

  /**
   * Delete a column
   */
  deleteColumn(columnId: string): Observable<ApiResponse<{ id: string }>> {
    return from(
      axios.delete<ApiResponse<{ id: string }>>(`${this.columnsUrl}/${columnId}`).then(res => res.data).catch(handleAxiosError)
    );
  }
}
