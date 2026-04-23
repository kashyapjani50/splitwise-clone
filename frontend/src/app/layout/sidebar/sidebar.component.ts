import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as GroupActions from '../../store/groups/group.actions';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar" [class.collapsed]="collapsed">
      <div class="sidebar-brand" (click)="collapsed = !collapsed">
        <div class="brand-logo">💰</div>
        <span class="brand-name" *ngIf="!collapsed">SplitWise</span>
        <button class="collapse-btn" *ngIf="!collapsed">☰</button>
      </div>

      <nav class="sidebar-nav">
        <a class="nav-item" routerLink="/dashboard" routerLinkActive="active" id="nav-dashboard">
          <span class="nav-icon">🏠</span>
          <span class="nav-label" *ngIf="!collapsed">Dashboard</span>
        </a>
        <a class="nav-item" routerLink="/groups" routerLinkActive="active" id="nav-groups">
          <span class="nav-icon">👥</span>
          <span class="nav-label" *ngIf="!collapsed">Groups</span>
        </a>
        <a class="nav-item" routerLink="/expenses/new" routerLinkActive="active" id="nav-add-expense">
          <span class="nav-icon add-icon">+</span>
          <span class="nav-label" *ngIf="!collapsed">Add Expense</span>
        </a>
        <a class="nav-item" routerLink="/settlements" routerLinkActive="active" id="nav-settlements">
          <span class="nav-icon">⚖️</span>
          <span class="nav-label" *ngIf="!collapsed">Settlements</span>
        </a>
        <a class="nav-item" routerLink="/analytics" routerLinkActive="active" id="nav-analytics">
          <span class="nav-icon">📊</span>
          <span class="nav-label" *ngIf="!collapsed">Analytics</span>
        </a>
      </nav>

      <div class="sidebar-footer">
        <a class="nav-item" routerLink="/profile" routerLinkActive="active" id="nav-profile">
          <div class="avatar avatar-sm" [style.background]="avatarColor">
            {{ user?.name?.charAt(0)?.toUpperCase() }}
          </div>
          <div class="user-info" *ngIf="!collapsed">
            <span class="user-name">{{ user?.name }}</span>
            <span class="user-email">{{ user?.email }}</span>
          </div>
        </a>
        <button class="nav-item logout-btn" (click)="logout()" id="btn-logout" *ngIf="!collapsed">
          <span class="nav-icon">🚪</span>
          <span class="nav-label">Logout</span>
        </button>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 260px;
      background: var(--bg-sidebar);
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      height: 100vh;
      transition: width 0.3s ease;
      flex-shrink: 0;
      box-shadow: 2px 0 20px rgba(0,0,0,.04);
    }
    .sidebar.collapsed { width: 68px; }

    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 16px;
      border-bottom: 1px solid var(--border);
      cursor: pointer;
      user-select: none;
    }
    .brand-logo { font-size: 1.5rem; flex-shrink: 0; }
    .brand-name {
      font-family: var(--font-display);
      font-size: 1.25rem;
      font-weight: 800;
      background: var(--gradient-primary);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      flex: 1;
    }
    .collapse-btn { background: none; border: none; cursor: pointer; font-size: 1.1rem; color: var(--text-muted); }

    .sidebar-nav {
      flex: 1;
      padding: 12px 8px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 11px 12px;
      border-radius: var(--radius-sm);
      text-decoration: none;
      color: var(--text-secondary);
      font-size: 0.9rem;
      font-weight: 500;
      transition: var(--transition);
      cursor: pointer;
      border: none;
      background: none;
      width: 100%;
      text-align: left;
    }
    .nav-item:hover { background: rgba(102,126,234,.08); color: var(--primary); }
    .nav-item.active {
      background: rgba(102,126,234,.12);
      color: var(--primary);
      font-weight: 600;
    }
    .nav-icon { font-size: 1.1rem; width: 24px; text-align: center; flex-shrink: 0; }
    .add-icon {
      width: 24px;
      height: 24px;
      background: var(--gradient-primary);
      color: white;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
      font-weight: 700;
      line-height: 1;
    }
    .nav-label { overflow: hidden; white-space: nowrap; }

    .sidebar-footer {
      border-top: 1px solid var(--border);
      padding: 8px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .user-info { display: flex; flex-direction: column; overflow: hidden; }
    .user-name { font-weight: 600; font-size: 0.875rem; color: var(--text-primary); }
    .user-email { font-size: 0.75rem; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; }
    .logout-btn { color: var(--text-muted); }
    .logout-btn:hover { color: var(--danger); background: rgba(229,62,62,.08); }

    @media (max-width: 768px) { .sidebar { display: none; } }
  `]
})
export class SidebarComponent {
  collapsed = false;
  user$ = this.authService.currentUser$;
  user = this.authService.getCurrentUser();
  avatarColor = '#667eea';

  constructor(private authService: AuthService, private store: Store) {}

  logout() {
    this.authService.logout();
  }
}
