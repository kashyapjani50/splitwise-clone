import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private apiUrl = environment.apiUrl;
  constructor(private http: HttpClient) {}

  getSummary(groupId?: number, from?: string, to?: string): Observable<any> {
    let url = `${this.apiUrl}/analytics/summary`;
    const params: any = {};
    if (groupId) params.groupId = groupId;
    if (from) params.from = from;
    if (to) params.to = to;
    return this.http.get<any>(url, { params });
  }
}
