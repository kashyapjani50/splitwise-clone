import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { GroupService } from '../../core/services/group.service';
import { ExpenseService } from '../../core/services/expense.service';
import { SettlementService } from '../../core/services/settlement.service';
import { AuthService } from '../../core/services/auth.service';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard animate-fade-in">
      <!-- Header -->
      <div class="page-header mb-24">
        <div>
          <h1>Good {{ greeting }}, {{ (user?.name || 'User').split(' ')[0] }}! 👋</h1>
          <p>Here's your expense overview</p>
        </div>
        <a routerLink="/expenses/new" class="btn btn-primary" id="dash-add-expense">＋ Add Expense</a>
      </div>

      <!-- Balance Summary Cards -->
      <div class="grid-3 mb-24">
        <div class="balance-card owe">
          <div class="label">You Owe</div>
          <div class="amount">₹{{ totalOwe | number:'1.2-2' }}</div>
          <div class="subtext">to {{ oweCount }} people</div>
        </div>
        <div class="balance-card owed">
          <div class="label">You Are Owed</div>
          <div class="amount">₹{{ totalOwed | number:'1.2-2' }}</div>
          <div class="subtext">from {{ owedCount }} people</div>
        </div>
        <div class="balance-card neutral">
          <div class="label">Total Groups</div>
          <div class="amount">{{ groups.length }}</div>
          <div class="subtext">{{ totalExpenses }} expenses this month</div>
        </div>
      </div>

      <div class="dashboard-grid">
        <!-- Recent Expenses -->
        <div class="card">
          <div class="card-header mb-16">
            <h3>Recent Expenses</h3>
            <a routerLink="/groups" class="text-sm" style="color:var(--primary)">View All →</a>
          </div>
          <div *ngIf="loading" class="loading-center">
            <div class="spinner"></div>
          </div>
          <div *ngIf="!loading && recentExpenses.length === 0" class="empty-state" style="padding:32px">
            <div class="icon">📋</div>
            <h3>No expenses yet</h3>
            <p>Add your first expense to get started</p>
          </div>
          <div class="expense-list">
            <div class="expense-item animate-fade-in" *ngFor="let expense of recentExpenses">
              <div class="expense-icon">{{ getCategoryIcon(expense.category) }}</div>
              <div class="expense-info">
                <div class="expense-desc">{{ expense.description }}</div>
                <div class="expense-meta">
                  {{ expense.groupName }} · {{ expense.createdAt | date:'MMM d' }}
                </div>
              </div>
              <div class="expense-amount">
                <div class="amount-total">₹{{ expense.totalAmount | number:'1.2-2' }}</div>
                <div class="amount-split"
                     [class.owe]="expense.paidBy.id !== user?.id && getSplitAmount(expense) !== '0.00'"
                     [class.owed]="expense.paidBy.id === user?.id">
                  {{ expense.paidBy.id === user?.id ? 'you paid' : (getSplitAmount(expense) !== '0.00' ? 'you owe ₹' + getSplitAmount(expense) : 'settled') }}
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Groups -->
        <div class="card">
          <div class="card-header mb-16">
            <h3>My Groups</h3>
            <a routerLink="/groups" class="text-sm" style="color:var(--primary)">See All →</a>
          </div>
          <div class="groups-list">
            <a class="group-item animate-fade-in" *ngFor="let group of groups.slice(0,5)"
               [routerLink]="['/groups', group.id]" id="group-{{group.id}}">
              <div class="group-avatar" [style.background]="getGroupColor(group.type)">
                {{ getGroupIcon(group.type) }}
              </div>
              <div class="group-info">
                <div class="group-name">{{ group.name }}</div>
                <div class="group-meta">{{ group.memberCount }} members</div>
              </div>
              <span class="group-arrow">→</span>
            </a>
            <div *ngIf="groups.length === 0 && !loading" class="empty-state" style="padding:24px">
              <div class="icon">👥</div>
              <p>No groups yet. <a routerLink="/groups">Create one!</a></p>
            </div>
          </div>
          <a routerLink="/groups" class="btn btn-ghost w-full mt-16" id="dash-create-group">
            ＋ Create New Group
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 16px; }
    .page-header p { color: var(--text-secondary); margin-top: 4px; }
    .dashboard-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 24px; }

    .balance-card .subtext { font-size: .8rem; opacity: .8; margin-top: 4px; }

    .card-header { display: flex; justify-content: space-between; align-items: center; }

    .expense-list { display: flex; flex-direction: column; gap: 4px; }
    .expense-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      border-radius: var(--radius-sm);
      transition: var(--transition);
    }
    .expense-item:hover { background: rgba(102,126,234,.05); }
    .expense-icon { font-size: 1.5rem; flex-shrink: 0; }
    .expense-info { flex: 1; overflow: hidden; }
    .expense-desc { font-weight: 500; color: var(--text-primary); font-size: .95rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .expense-meta { font-size: .78rem; color: var(--text-muted); margin-top: 2px; }
    .expense-amount { text-align: right; flex-shrink: 0; }
    .amount-total { font-weight: 700; color: var(--text-primary); }
    .amount-split { font-size: .78rem; margin-top: 2px; }
    .amount-split.owe { color: var(--danger); }
    .amount-split.owed { color: var(--success); }

    .groups-list { display: flex; flex-direction: column; gap: 4px; }
    .group-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      border-radius: var(--radius-sm);
      text-decoration: none;
      color: inherit;
      transition: var(--transition);
    }
    .group-item:hover { background: rgba(102,126,234,.05); }
    .group-avatar { width: 40px; height: 40px; border-radius: var(--radius-sm); display: flex; align-items: center; justify-content: center; font-size: 1.3rem; flex-shrink: 0; }
    .group-info { flex: 1; }
    .group-name { font-weight: 600; color: var(--text-primary); }
    .group-meta { font-size: .78rem; color: var(--text-muted); }
    .group-arrow { color: var(--text-muted); }
    .loading-center { display: flex; justify-content: center; padding: 32px; }

    @media (max-width: 1024px) { .dashboard-grid { grid-template-columns: 1fr; } }
  `]
})
export class DashboardComponent implements OnInit {
  groups: any[] = [];
  recentExpenses: any[] = [];
  loading = true;
  totalOwe = 0;
  totalOwed = 0;
  oweCount = 0;
  owedCount = 0;
  totalExpenses = 0;
  user = this.authService.getCurrentUser();

  greeting = new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening';

  constructor(
    private groupService: GroupService,
    private expenseService: ExpenseService,
    private settlementService: SettlementService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.groupService.getMyGroups().subscribe(res => {
      this.groups = res.data || [];
      this.loading = false;

      // Load expenses AND balances from first few groups in parallel
      this.groups.slice(0, 3).forEach(g => {
        // Fetch expenses
        this.expenseService.getGroupExpenses(g.id).subscribe(er => {
          const exps = (er.data || []).slice(0, 5);
          this.recentExpenses = [...this.recentExpenses, ...exps]
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 8);
          this.totalExpenses += exps.length;
        });

        // Fetch balance for this group and accumulate totals
        this.settlementService.getBalances(g.id).pipe(
          catchError(() => of({ data: null }))
        ).subscribe(br => {
          const balance = br.data;
          if (!balance) return;
          // totalOwing = how much current user owes to others in this group
          // totalOwed  = how much others owe the current user in this group
          const owing = parseFloat(balance.totalOwing) || 0;
          const owed  = parseFloat(balance.totalOwed)  || 0;
          if (owing > 0) {
            this.totalOwe += owing;
            this.oweCount += 1;
          }
          if (owed > 0) {
            this.totalOwed += owed;
            this.owedCount += 1;
          }
        });
      });
    });
  }

  getCategoryIcon(category: string) {
    const icons: any = {
      FOOD: '🍔', TRANSPORT: '🚗', ACCOMMODATION: '🏨', ENTERTAINMENT: '🎬',
      GROCERIES: '🛒', UTILITIES: '⚡', HEALTH: '💊', RENT: '🏠',
      SUBSCRIPTION: '📱', TRAVEL: '✈️', SHOPPING: '🛍️', OTHER: '💸'
    };
    return icons[category] || '💸';
  }

  getSplitAmount(expense: any): string {
    const split = expense.splits?.find((s: any) => s.user.id === this.user?.id);
    return split ? split.amount.toFixed(2) : '0.00';
  }

  getGroupColor(type: string): string {
    const colors: any = {
      TRIP: '#667eea', HOME: '#11998e', OFFICE: '#764ba2',
      COUPLE: '#e53e3e', OTHER: '#f6ad55'
    };
    return colors[type] || '#667eea';
  }

  getGroupIcon(type: string): string {
    const icons: any = { TRIP: '✈️', HOME: '🏠', OFFICE: '💼', COUPLE: '❤️', OTHER: '👥' };
    return icons[type] || '👥';
  }
}
