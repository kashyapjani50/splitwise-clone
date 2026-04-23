import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { HeaderComponent } from '../header/header.component';
import { CommonModule } from '@angular/common';
import { WebSocketService } from '../../core/services/websocket.service';
import { Store } from '@ngrx/store';
import * as GroupActions from '../../store/groups/group.actions';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent, HeaderComponent],
  template: `
    <div class="app-container">
      <app-sidebar />
      <div class="app-body">
        <app-header />
        <main class="main-content animate-fade-in">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [`
    .app-container { display: flex; height: 100vh; overflow: hidden; }
    .app-body { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
    .main-content { flex: 1; overflow-y: auto; padding: 28px 32px; }
    @media (max-width: 768px) { .main-content { padding: 16px; } }
  `]
})
export class ShellComponent implements OnInit {
  constructor(private wsService: WebSocketService, private store: Store) {}
  ngOnInit() {
    this.store.dispatch(GroupActions.loadGroups());
    this.wsService.connect();
  }
}
