import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ExpenseService {
  private apiUrl = environment.apiUrl;
  constructor(private http: HttpClient) {}

  createExpense(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/expenses`, data);
  }

  getGroupExpenses(groupId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/groups/${groupId}/expenses`);
  }

  getExpense(expenseId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/expenses/${expenseId}`);
  }

  updateExpense(expenseId: number, data: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/expenses/${expenseId}`, data);
  }

  deleteExpense(expenseId: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/expenses/${expenseId}`);
  }

  parseText(text: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/parse/text`, { text });
  }

  parseReceipt(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<any>(`${this.apiUrl}/parse/receipt`, formData);
  }
}
