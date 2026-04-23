import { Injectable, OnDestroy } from '@angular/core';
import { Client, IMessage, StompSubscription } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { Subject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class WebSocketService implements OnDestroy {
  private client!: Client;
  private subscriptions = new Map<string, StompSubscription>();
  
  private expenseUpdates$ = new Subject<any>();
  private balanceUpdates$ = new Subject<any>();
  private notifications$ = new Subject<any>();

  expenseUpdates = this.expenseUpdates$.asObservable();
  balanceUpdates = this.balanceUpdates$.asObservable();
  notifications = this.notifications$.asObservable();

  constructor(private authService: AuthService) {}

  connect() {
    if (this.client?.active) return;

    this.client = new Client({
      webSocketFactory: () => new SockJS(environment.wsUrl),
      connectHeaders: { Authorization: `Bearer ${this.authService.getToken()}` },
      reconnectDelay: 5000,
      onConnect: () => {
        console.log('WebSocket connected');
        const user = this.authService.getCurrentUser();
        if (user) this.subscribePersonal(user.id);
      },
      onDisconnect: () => console.log('WebSocket disconnected'),
    });
    this.client.activate();
  }

  subscribeToGroup(groupId: number) {
    if (!this.client?.active) return;
    const expDest = `/topic/group/${groupId}/expenses`;
    const balDest = `/topic/group/${groupId}/balances`;

    if (!this.subscriptions.has(expDest)) {
      this.subscriptions.set(expDest,
        this.client.subscribe(expDest, (msg: IMessage) =>
          this.expenseUpdates$.next(JSON.parse(msg.body))));
    }
    if (!this.subscriptions.has(balDest)) {
      this.subscriptions.set(balDest,
        this.client.subscribe(balDest, (msg: IMessage) =>
          this.balanceUpdates$.next(JSON.parse(msg.body))));
    }
  }

  private subscribePersonal(userId: number) {
    const dest = `/user/${userId}/queue/notifications`;
    if (!this.subscriptions.has(dest)) {
      this.subscriptions.set(dest,
        this.client.subscribe(dest, (msg: IMessage) =>
          this.notifications$.next(JSON.parse(msg.body))));
    }
  }

  unsubscribeGroup(groupId: number) {
    [`/topic/group/${groupId}/expenses`, `/topic/group/${groupId}/balances`].forEach(d => {
      this.subscriptions.get(d)?.unsubscribe();
      this.subscriptions.delete(d);
    });
  }

  disconnect() { this.client?.deactivate(); }

  ngOnDestroy() { this.disconnect(); }
}
