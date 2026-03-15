import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import axios from 'axios';

function handleAxiosError(err: any): never {
  if (err.response) {
    throw { error: err.response.data, status: err.response.status };
  }
  throw { error: { message: err.message || 'Network error' }, status: 0 };
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  statusCode: number;
  message: string;
  success: boolean;
  data: {
    id: string;
    email: string;
    name: string;
    token: string;
  } | null;
  timestamp: string;
  errorType?: 'email_not_found' | 'incorrect_password';
}

@Injectable({
  providedIn: 'root'
})
export class AuthApiService {
  private apiUrl = 'http://localhost:3000/api/auth';

  /**
   * Login with email and password
   */
  login(email: string, password: string): Observable<AuthResponse> {
<<<<<<< HEAD
    return from(
      axios.post<AuthResponse>(`${this.apiUrl}/login`, { email, credential: btoa(password) })
        .then(res => res.data)
        .catch(handleAxiosError)
    );
=======
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email, credential: btoa(password) });
>>>>>>> 2f41808cdd45e0c74f1379ee14562c2768882802
  }

  /**
   * Signup with email and password
   */
  signup(email: string, password: string): Observable<AuthResponse> {
<<<<<<< HEAD
    return from(
      axios.post<AuthResponse>(`${this.apiUrl}/signup`, { email, credential: btoa(password) })
        .then(res => res.data)
        .catch(handleAxiosError)
    );
=======
    return this.http.post<AuthResponse>(`${this.apiUrl}/signup`, { email, credential: btoa(password) });
>>>>>>> 2f41808cdd45e0c74f1379ee14562c2768882802
  }

  /**
   * Logout
   */
  logout(): Observable<AuthResponse> {
    return from(
      axios.post<AuthResponse>(`${this.apiUrl}/logout`, {})
        .then(res => res.data)
        .catch(handleAxiosError)
    );
  }

  /**
   * Update user profile
   */
  updateProfile(userId: string, updates: { name?: string; avatar?: string; password?: string; currentPassword?: string }): Observable<AuthResponse> {
    const payload: any = { ...updates };
    if (payload.password) {
      payload.credential = btoa(payload.password);
      delete payload.password;
    }
    if (payload.currentPassword) {
      payload.currentCredential = btoa(payload.currentPassword);
      delete payload.currentPassword;
    }
    return from(
      axios.put<AuthResponse>(`${this.apiUrl}/profile/${userId}`, payload)
        .then(res => res.data)
        .catch(handleAxiosError)
    );
  }
}