import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private apiUrl = environment.apiUrl;
  unreadCount$ = new BehaviorSubject<number>(0);

  constructor(private http: HttpClient) {}

  getAll(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/notifications`);
  }

  getUnreadCount(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/notifications/unread-count`).pipe(
      tap(res => this.unreadCount$.next(res.data ?? 0))
    );
  }

  markRead(id: number): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/notifications/${id}/read`, {});
  }

  markAllRead(): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/notifications/read-all`, {}).pipe(
      tap(() => this.unreadCount$.next(0))
    );
  }
}
