import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Group {
  id: number;
  name: string;
  description?: string;
  type: string;
  avatarUrl?: string;
  createdBy: any;
  members: GroupMember[];
  memberCount: number;
  createdAt: string;
}

export interface GroupMember {
  id: number;
  user: any;
  role: 'ADMIN' | 'MEMBER';
  joinedAt: string;
}

@Injectable({ providedIn: 'root' })
export class GroupService {
  private apiUrl = environment.apiUrl;
  constructor(private http: HttpClient) {}

  getMyGroups(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/groups`);
  }

  getGroup(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/groups/${id}`);
  }

  createGroup(data: { name: string; description?: string; type: string; memberIds?: number[] }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/groups`, data);
  }

  addMember(groupId: number, userId: number, role = 'MEMBER'): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/groups/${groupId}/members`, { userId, role });
  }

  removeMember(groupId: number, userId: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/groups/${groupId}/members/${userId}`);
  }

  deleteGroup(groupId: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/groups/${groupId}`);
  }

  searchUsers(query: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/users/search`, { params: new HttpParams().set('query', query) });
  }
}
