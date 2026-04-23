import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GroupService } from '../../../core/services/group.service';
import { ExpenseService } from '../../../core/services/expense.service';
import { SettlementService } from '../../../core/services/settlement.service';
import { WebSocketService } from '../../../core/services/websocket.service';
import { AuthService } from '../../../core/services/auth.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-group-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="animate-fade-in" *ngIf="group">
      <!-- Back + Group Header -->
      <div class="group-hero" [style.background]="getGroupGradient(group.type)">
        <a routerLink="/groups" class="back-btn">← Back</a>
        <div class="hero-content">
          <div class="group-icon">{{ getGroupIcon(group.type) }}</div>
          <div>
            <h1>{{ group.name }}</h1>
            <p>{{ group.description || group.type }} · {{ group.memberCount }} members</p>
          </div>
        </div>
        <div class="hero-actions">
          <a [routerLink]="['/expenses/new']" [queryParams]="{groupId: group.id}" class="btn btn-hero" id="group-add-expense">
            ＋ Add Expense
          </a>
          <button class="btn btn-hero-outline" (click)="showMembers = !showMembers" id="btn-toggle-members">
            👥 Members
          </button>
        </div>
      </div>

      <!-- Tabs -->
      <div class="tabs mb-24">
        <button class="tab" [class.active]="activeTab==='expenses'" (click)="activeTab='expenses'" id="tab-expenses">Expenses</button>
        <button class="tab" [class.active]="activeTab==='balances'" (click)="activeTab='balances'; loadBalances()" id="tab-balances">Balances</button>
        <button class="tab" [class.active]="activeTab==='settle'" (click)="activeTab='settle'; loadSettlements()" id="tab-settle">Settle Up</button>
      </div>

      <!-- Expenses Tab -->
      <div *ngIf="activeTab==='expenses'">
        <div *ngIf="loadingExpenses" class="flex items-center justify-between" style="padding:40px;justify-content:center">
          <div class="spinner"></div>
        </div>
        <div class="expense-list" *ngIf="!loadingExpenses">
          <div class="expense-card animate-fade-in" *ngFor="let expense of expenses" [id]="'expense-' + expense.id">
            <div class="expense-cat-icon">{{ getCatIcon(expense.category) }}</div>
            <div class="expense-main">
              <div class="expense-title">{{ expense.description }}</div>
              <div class="expense-paid-by">Paid by <strong>{{ expense.paidBy.name }}</strong> · {{ expense.createdAt | date:'MMM d, y' }}</div>
              <div class="expense-splits">
                <span class="split-chip" *ngFor="let s of expense.splits">
                  <span class="avatar avatar-sm" [style.background]="'#667eea'">{{ s.user.name.charAt(0) }}</span>
                  {{ s.user.name.split(' ')[0] }}: ₹{{ s.amount | number:'1.2-2' }}
                </span>
              </div>
            </div>
            <div class="expense-right">
              <div class="expense-total">₹{{ expense.totalAmount | number:'1.2-2' }}</div>
              <div class="expense-type badge badge-primary">{{ expense.splitType }}</div>
              <button class="btn btn-ghost btn-sm" (click)="deleteExpense(expense.id)" [id]="'del-expense-' + expense.id">🗑️</button>
            </div>
          </div>
          <div *ngIf="expenses.length === 0" class="empty-state">
            <div class="icon">📋</div>
            <h3>No expenses yet</h3>
            <p>Add your first expense to this group</p>
          </div>
        </div>
      </div>

      <!-- Balances Tab -->
      <div *ngIf="activeTab==='balances'">
        <div class="balances-grid" *ngIf="balance">
          <div class="balance-summary-card">
            <div class="bs-label">You Owe</div>
            <div class="bs-amount owe">₹{{ balance.totalOwed | number:'1.2-2' }}</div>
          </div>
          <div class="balance-summary-card">
            <div class="bs-label">You're Owed</div>
            <div class="bs-amount owed">₹{{ balance.totalOwing | number:'1.2-2' }}</div>
          </div>
          <div class="balance-summary-card">
            <div class="bs-label">Net</div>
            <div class="bs-amount" [class.owe]="balance.netBalance < 0" [class.owed]="balance.netBalance > 0">
              ₹{{ balance.netBalance | number:'1.2-2' }}
            </div>
          </div>
        </div>
      </div>

      <!-- Settle Up Tab -->
      <div *ngIf="activeTab==='settle'">
        <div class="settle-header mb-16">
          <h3>Suggested Settlements</h3>
          <p class="text-sm">Minimum transactions needed to clear all debts</p>
        </div>
        <div *ngIf="loadingSettle" style="display:flex;justify-content:center;padding:40px">
          <div class="spinner"></div>
        </div>
        <div class="settlement-list" *ngIf="!loadingSettle">
          <div *ngFor="let s of settlements?.suggestions" class="settlement-arrow">
            <div class="flex items-center gap-8">
              <div class="avatar avatar-sm" [style.background]="'#e53e3e'">{{ s.from.name.charAt(0) }}</div>
              <span class="font-semibold">{{ s.from.name }}</span>
            </div>
            <div class="settle-amount flex-col items-center">
              <span class="font-bold" style="color:var(--primary)">₹{{ s.amount | number:'1.2-2' }}</span>
              <div class="arrow-line"></div>
            </div>
            <div class="flex items-center gap-8">
              <span class="font-semibold">{{ s.to.name }}</span>
              <div class="avatar avatar-sm" [style.background]="'#11998e'">{{ s.to.name.charAt(0) }}</div>
            </div>
            <button class="btn btn-success btn-sm" (click)="initiatePayment(s)" [id]="'settle-' + s.from.id + '-' + s.to.id">
              Pay Now
            </button>
          </div>
          <div *ngIf="!settlements?.suggestions?.length" class="empty-state">
            <div class="icon">✅</div>
            <h3>All settled up!</h3>
            <p>Nobody owes anything in this group</p>
          </div>
        </div>
      </div>

      <!-- Members Sidebar -->
      <div class="members-drawer" *ngIf="showMembers">
        <div class="drawer-overlay" (click)="showMembers = false"></div>
        <div class="drawer-panel animate-slide-in">
          <div class="drawer-header">
            <h3>Group Members</h3>
            <button (click)="showMembers = false">✕</button>
          </div>
          <div class="members-list">
            <div class="member-item" *ngFor="let m of group.members">
              <div class="avatar avatar-md" [style.background]="'#667eea'">{{ m.user?.name?.charAt(0) }}</div>
              <div>
                <div class="font-semibold">{{ m.user?.name }}</div>
                <div class="text-xs opacity-60">{{ m.user?.email }}</div>
              </div>
              <span class="badge" [class.badge-primary]="m.role==='ADMIN'" [class.badge-success]="m.role!=='ADMIN'">
                {{ m.role }}
              </span>
            </div>
          </div>
          <div class="drawer-footer">
            <div class="form-group">
              <input class="form-control" [(ngModel)]="memberSearchQuery"
                     placeholder="Search or email to add..." (input)="searchUsers()" id="member-search" />
            </div>
            <div class="search-results">
              <div class="search-item" *ngFor="let u of searchResults" (click)="addMember(u.id)">
                <div class="avatar avatar-sm" [style.background]="'#764ba2'">{{ u.name.charAt(0) }}</div>
                <div>
                  <div class="font-semibold text-sm">{{ u.name }}</div>
                  <div class="text-xs opacity-60">{{ u.email }}</div>
                </div>
                <button class="btn btn-ghost btn-sm">＋ Add</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .group-hero {
      border-radius: var(--radius-lg);
      padding: 28px;
      margin-bottom: 24px;
      color: white;
      position: relative;
    }
    .back-btn { color: rgba(255,255,255,.8); font-size: .875rem; display: inline-block; margin-bottom: 16px; }
    .back-btn:hover { color: white; }
    .hero-content { display: flex; align-items: center; gap: 16px; margin-bottom: 20px; }
    .group-icon { font-size: 2.5rem; }
    .hero-content h1 { color: white; font-size: 1.75rem; }
    .hero-content p { color: rgba(255,255,255,.85); }
    .hero-actions { display: flex; gap: 12px; flex-wrap: wrap; }
    .btn-hero {
      background: rgba(255,255,255,.2);
      color: white;
      border: 2px solid rgba(255,255,255,.4);
      padding: 10px 20px;
      border-radius: 999px;
      font-weight: 600;
      cursor: pointer;
      transition: var(--transition);
    }
    .btn-hero:hover { background: rgba(255,255,255,.3); }
    .btn-hero-outline { background: transparent; color: white; border: 2px solid rgba(255,255,255,.4); padding: 10px 20px; border-radius: 999px; font-weight: 600; cursor: pointer; transition: var(--transition); }

    .tabs { display: flex; gap: 4px; background: var(--bg-primary); padding: 4px; border-radius: 999px; width: fit-content; }
    .tab { padding: 8px 20px; border-radius: 999px; border: none; background: none; cursor: pointer; font-weight: 500; color: var(--text-secondary); transition: var(--transition); font-size: .9rem; }
    .tab.active { background: var(--gradient-primary); color: white; }

    .expense-list { display: flex; flex-direction: column; gap: 12px; }
    .expense-card {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      padding: 20px;
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      transition: var(--transition);
    }
    .expense-card:hover { box-shadow: var(--shadow-md); border-color: var(--primary); }
    .expense-cat-icon { font-size: 1.75rem; flex-shrink: 0; }
    .expense-main { flex: 1; }
    .expense-title { font-weight: 700; font-size: 1rem; color: var(--text-primary); margin-bottom: 4px; }
    .expense-paid-by { font-size: .8rem; color: var(--text-muted); margin-bottom: 8px; }
    .expense-splits { display: flex; flex-wrap: wrap; gap: 6px; }
    .split-chip { display: inline-flex; align-items: center; gap: 4px; background: var(--bg-primary); padding: 3px 8px; border-radius: 999px; font-size: .75rem; color: var(--text-secondary); }
    .expense-right { text-align: right; flex-shrink: 0; display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
    .expense-total { font-weight: 800; font-size: 1.1rem; color: var(--text-primary); font-family: var(--font-display); }
    .btn-sm { padding: 4px 10px; font-size: .78rem; }

    .balances-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; }
    .balance-summary-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius-md); padding: 20px; text-align: center; }
    .bs-label { font-size: .8rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: .08em; }
    .bs-amount { font-size: 1.75rem; font-weight: 800; font-family: var(--font-display); margin-top: 8px; }
    .bs-amount.owe { color: var(--danger); }
    .bs-amount.owed { color: var(--success); }

    .settle-header p { color: var(--text-secondary); margin-top: 4px; }
    .settlement-list { display: flex; flex-direction: column; gap: 12px; }
    .settlement-arrow { justify-content: space-between; }
    .settle-amount { text-align: center; flex: 1; }

    .members-drawer { position: fixed; inset: 0; z-index: 200; }
    .drawer-overlay { position: absolute; inset: 0; background: rgba(0,0,0,.5); backdrop-filter: blur(4px); }
    .drawer-panel {
      position: absolute;
      right: 0; top: 0; bottom: 0;
      width: 360px;
      background: var(--bg-card);
      box-shadow: var(--shadow-lg);
      display: flex;
      flex-direction: column;
    }
    .drawer-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid var(--border); }
    .drawer-header button { background: none; border: none; font-size: 1.1rem; cursor: pointer; color: var(--text-muted); }
    .members-list { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 8px; }
    .member-item { display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: var(--radius-sm); background: var(--bg-primary); }
    .member-item > div:nth-child(2) { flex: 1; }
    .drawer-footer { border-top: 1px solid var(--border); padding: 16px; }
    .search-results { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }
    .search-item { display: flex; align-items: center; gap: 10px; padding: 10px; background: var(--bg-primary); border-radius: var(--radius-sm); cursor: pointer; transition: var(--transition); }
    .search-item:hover { background: rgba(102,126,234,.08); }
    .search-item > div:nth-child(2) { flex: 1; }

    @media (max-width: 768px) {
      .balances-grid { grid-template-columns: 1fr; }
      .drawer-panel { width: 100%; }
    }
  `]
})
export class GroupDetailComponent implements OnInit, OnDestroy {
  group: any;
  expenses: any[] = [];
  settlements: any;
  balance: any;
  activeTab = 'expenses';
  loading = true;
  loadingExpenses = true;
  loadingSettle = false;
  showMembers = false;
  memberSearchQuery = '';
  searchResults: any[] = [];
  private wsSub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private groupService: GroupService,
    private expenseService: ExpenseService,
    private settlementService: SettlementService,
    private wsService: WebSocketService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.groupService.getGroup(id).subscribe(res => {
      this.group = res.data;
      this.loading = false;
    });
    this.expenseService.getGroupExpenses(id).subscribe(res => {
      this.expenses = res.data || [];
      this.loadingExpenses = false;
    });
    this.wsService.subscribeToGroup(id);
    this.wsSub = this.wsService.expenseUpdates.subscribe(event => {
      if (event.type === 'EXPENSE_UPDATED') {
        const idx = this.expenses.findIndex(e => e.id === event.data.id);
        if (idx >= 0) this.expenses[idx] = event.data;
        else this.expenses = [event.data, ...this.expenses];
      } else if (event.type === 'EXPENSE_DELETED') {
        this.expenses = this.expenses.filter(e => e.id !== event.expenseId);
      }
    });
  }

  ngOnDestroy() {
    this.wsSub?.unsubscribe();
    if (this.group) this.wsService.unsubscribeGroup(this.group.id);
  }

  loadSettlements() {
    this.loadingSettle = true;
    this.settlementService.getSettlements(this.group.id).subscribe(res => {
      this.settlements = res.data;
      this.loadingSettle = false;
    });
  }

  loadBalances() {
    this.settlementService.getBalances(this.group.id).subscribe(res => this.balance = res.data);
  }

  deleteExpense(id: number) {
    if (!confirm('Delete this expense?')) return;
    this.expenseService.deleteExpense(id).subscribe(() => {
      this.expenses = this.expenses.filter(e => e.id !== id);
    });
  }

  initiatePayment(suggestion: any) {
    this.settlementService.createPaymentOrder({
      payeeId: suggestion.to.id,
      groupId: this.group.id,
      amount: suggestion.amount
    }).subscribe(res => {
      const order = res.data;
      const options = {
        key: order.razorpayKeyId,
        amount: order.amount * 100,
        currency: 'INR',
        name: 'SplitWise',
        description: `Settle with ${order.recipientName}`,
        order_id: order.razorpayOrderId,
        handler: (response: any) => {
          this.settlementService.verifyPayment({
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
            paymentId: order.paymentId
          }).subscribe(() => this.loadSettlements());
        }
      };
      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    });
  }

  searchUsers() {
    if (this.memberSearchQuery.length < 2) { this.searchResults = []; return; }
    this.groupService.searchUsers(this.memberSearchQuery).subscribe(res => {
      const memberIds = (this.group?.members || []).map((m: any) => m.user?.id);
      this.searchResults = (res.data || []).filter((u: any) => !memberIds.includes(u.id));
    });
  }

  addMember(userId: number) {
    this.groupService.addMember(this.group.id, userId).subscribe(res => {
      this.group = res.data;
      this.searchResults = [];
      this.memberSearchQuery = '';
    });
  }

  getCatIcon(cat: string) {
    const m: any = { FOOD:'🍔',TRANSPORT:'🚗',ACCOMMODATION:'🏨',ENTERTAINMENT:'🎬',GROCERIES:'🛒',UTILITIES:'⚡',HEALTH:'💊',RENT:'🏠',SUBSCRIPTION:'📱',TRAVEL:'✈️',SHOPPING:'🛍️',OTHER:'💸' };
    return m[cat] || '💸';
  }
  getGroupGradient(type: string) {
    const m: any = { TRIP:'linear-gradient(135deg,#667eea,#764ba2)',HOME:'linear-gradient(135deg,#11998e,#38ef7d)',OFFICE:'linear-gradient(135deg,#f953c6,#b91d73)',COUPLE:'linear-gradient(135deg,#e53e3e,#fc8181)',OTHER:'linear-gradient(135deg,#f6ad55,#f6e05e)' };
    return m[type] || m['OTHER'];
  }
  getGroupIcon(type: string) {
    const m: any = { TRIP:'✈️',HOME:'🏠',OFFICE:'💼',COUPLE:'❤️',OTHER:'👥' };
    return m[type] || '👥';
  }
}
