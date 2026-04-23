import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface User {
  id: number;
  name: string;
  email: string;
  avatarUrl?: string;
  phone?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = environment.apiUrl;
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) this.currentUserSubject.next(JSON.parse(storedUser));
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auth/login`, { email, password }).pipe(
      tap(res => this.setSession(res.data))
    );
  }

  register(name: string, email: string, password: string, phone?: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auth/register`, { name, email, password, phone }).pipe(
      tap(res => this.setSession(res.data))
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
    this.router.navigate(['/auth/login']);
  }

  private setSession(authData: AuthResponse) {
    localStorage.setItem('token', authData.accessToken);
    localStorage.setItem('refreshToken', authData.refreshToken);
    localStorage.setItem('currentUser', JSON.stringify(authData.user));
    this.currentUserSubject.next(authData.user);
  }

  getToken(): string | null { return localStorage.getItem('token'); }
  isLoggedIn(): boolean { return !!this.getToken() && !!this.currentUserSubject.value; }
  getCurrentUser(): User | null { return this.currentUserSubject.value; }

  updateProfile(name: string, phone?: string, avatarUrl?: string): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/users/me`, { name, phone, avatarUrl }).pipe(
      tap(res => {
        const updated = { ...this.currentUserSubject.value!, ...res.data };
        localStorage.setItem('currentUser', JSON.stringify(updated));
        this.currentUserSubject.next(updated);
      })
    );
  }
}
