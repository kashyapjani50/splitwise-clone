import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../../core/services/theme.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header class="app-header">
      <div class="header-search">
        <span class="search-icon">🔍</span>
        <input type="text" class="search-input" placeholder="Search expenses, groups..." id="header-search" />
      </div>

      <div class="header-actions">
        <button class="btn-icon header-btn" (click)="themeService.toggle()" id="btn-toggle-theme"
                title="Toggle dark mode">
          {{ themeService.dark ? '☀️' : '🌙' }}
        </button>

        <button class="btn-icon header-btn notif-btn" routerLink="/notifications" id="btn-notifications"
                title="Notifications">
          🔔
          <span class="notif-badge" *ngIf="(notifService.unreadCount$ | async)! > 0">
            {{ notifService.unreadCount$ | async }}
          </span>
        </button>

        <a routerLink="/expenses/new" class="btn btn-primary btn-add" id="header-add-expense">
          <span>＋</span> Add Expense
        </a>
      </div>
    </header>
  `,
  styles: [`
    .app-header {
      height: 64px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px;
      background: var(--bg-card);
      gap: 20px;
      flex-shrink: 0;
    }
    .header-search {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: 1;
      max-width: 480px;
      background: var(--bg-primary);
      border: 2px solid var(--border);
      border-radius: 999px;
      padding: 8px 16px;
      transition: var(--transition);
    }
    .header-search:focus-within { border-color: var(--primary); }
    .search-icon { color: var(--text-muted); }
    .search-input { background: none; border: none; outline: none; width: 100%; font-size: 0.9rem; color: var(--text-primary); }
    .search-input::placeholder { color: var(--text-muted); }

    .header-actions { display: flex; align-items: center; gap: 8px; }
    .header-btn {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: none;
      background: var(--bg-primary);
      cursor: pointer;
      font-size: 1.1rem;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      color: var(--text-secondary);
      transition: var(--transition);
    }
    .header-btn:hover { background: rgba(102,126,234,.1); }
    .notif-badge {
      position: absolute;
      top: 2px; right: 2px;
      background: var(--danger);
      color: white;
      font-size: 0.6rem;
      font-weight: 700;
      min-width: 16px;
      height: 16px;
      border-radius: 999px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 3px;
    }
    .btn-add { font-size: 0.875rem; padding: 8px 16px; border-radius: 999px; }
    @media (max-width: 640px) { .header-search { display: none; } .btn-add span { display: none; } }
  `]
})
export class HeaderComponent implements OnInit {
  constructor(
    public themeService: ThemeService,
    public notifService: NotificationService
  ) {}

  ngOnInit() {
    this.notifService.getUnreadCount().subscribe();
  }
}
