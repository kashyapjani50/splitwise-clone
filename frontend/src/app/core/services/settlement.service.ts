import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SettlementService {
  private apiUrl = environment.apiUrl;
  constructor(private http: HttpClient) {}

  getSettlements(groupId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/groups/${groupId}/settlements`);
  }

  getBalances(groupId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/groups/${groupId}/balances`);
  }

  markAsPaid(data: { payeeId: number; groupId: number; amount: number; notes?: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/payments/mark-paid`, data);
  }

  createPaymentOrder(data: { payeeId: number; groupId: number; amount: number; notes?: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/payments/order`, data);
  }

  verifyPayment(data: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    paymentId: number;
  }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/payments/verify`, data);
  }
}
