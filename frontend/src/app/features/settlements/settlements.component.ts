import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GroupService } from '../../core/services/group.service';
import { SettlementService } from '../../core/services/settlement.service';

@Component({
  selector: 'app-settlements',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="animate-fade-in">
      <div class="page-header mb-24">
        <div>
          <h1>Settlements</h1>
          <p>Minimum transactions to clear all debts</p>
        </div>
      </div>

      <!-- Toast notification -->
      <div class="toast" *ngIf="toast" [class]="'toast toast-' + toast.type">
        {{ toast.message }}
      </div>

      <div class="form-group mb-24" style="max-width:320px">
        <label class="form-label">Select Group</label>
        <select class="form-control" [(ngModel)]="selectedGroupId" (change)="loadSettlements()" id="settle-group-select">
          <option value="">Select a group...</option>
          <option *ngFor="let g of groups" [value]="g.id">{{ g.name }}</option>
        </select>
      </div>

      <div *ngIf="loading" style="display:flex;justify-content:center;padding:60px">
        <div class="spinner"></div>
      </div>

      <div *ngIf="!loading && settlements">
        <div class="settle-stats grid-3 mb-24">
          <div class="stat-card card">
            <div class="stat-label">Transactions Needed</div>
            <div class="stat-val">{{ settlements.totalTransactionsRequired }}</div>
          </div>
          <div class="stat-card card">
            <div class="stat-label">Total to Settle</div>
            <div class="stat-val">₹{{ settlements.totalAmountToSettle | number:'1.2-2' }}</div>
          </div>
          <div class="stat-card card">
            <div class="stat-label">Status</div>
            <div class="stat-val" [style.color]="settlements.totalTransactionsRequired === 0 ? 'var(--success)' : 'var(--warning)'">
              {{ settlements.totalTransactionsRequired === 0 ? '✅ All Clear' : '⏳ Pending' }}
            </div>
          </div>
        </div>

        <div class="card">
          <h3 class="mb-16">Settlement Plan</h3>
          <div class="settlement-list" *ngIf="settlements.suggestions?.length">
            <div class="settlement-arrow" *ngFor="let s of settlements.suggestions; let i = index"
                 [id]="'settlement-' + i">
              <div class="settle-from">
                <div class="avatar avatar-md" [style.background]="'#e53e3e'">{{ s.from.name.charAt(0) }}</div>
                <div>
                  <div class="font-semibold">{{ s.from.name }}</div>
                  <div class="text-xs opacity-60">{{ s.from.email }}</div>
                </div>
              </div>
              <div class="settle-center">
                <div class="settle-amount-badge">₹{{ s.amount | number:'1.2-2' }}</div>
                <div class="settle-line">→</div>
              </div>
              <div class="settle-to">
                <div>
                  <div class="font-semibold text-right">{{ s.to.name }}</div>
                  <div class="text-xs opacity-60 text-right">{{ s.to.email }}</div>
                </div>
                <div class="avatar avatar-md" [style.background]="'#11998e'">{{ s.to.name.charAt(0) }}</div>
              </div>

              <!-- Action buttons -->
              <div class="settle-actions">
                <!-- Razorpay Pay Now -->
                <button class="btn btn-success"
                        (click)="payNow(s, i)"
                        [disabled]="processingIdx === i"
                        [id]="'pay-' + i">
                  <span *ngIf="processingIdx !== i">💳 Pay Online</span>
                  <span *ngIf="processingIdx === i">⏳ Processing...</span>
                </button>
                <!-- Manual Mark as Paid -->
                <button class="btn btn-ghost"
                        (click)="markAsPaid(s, i)"
                        [disabled]="processingIdx === i"
                        [id]="'manual-pay-' + i"
                        title="Record cash/UPI payment without Razorpay">
                  ✅ Mark as Paid
                </button>
              </div>
            </div>
          </div>
          <div class="empty-state" *ngIf="!settlements.suggestions?.length">
            <div class="icon">🎉</div>
            <h3>All settled up!</h3>
            <p>No outstanding debts in this group</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 16px; }
    .page-header p { color: var(--text-secondary); margin-top: 4px; }
    .settle-stats .stat-card { text-align: center; }
    .stat-label { font-size: .75rem; text-transform: uppercase; letter-spacing: .08em; color: var(--text-muted); margin-bottom: 8px; }
    .stat-val { font-size: 1.75rem; font-weight: 800; font-family: var(--font-display); color: var(--text-primary); }
    .settlement-list { display: flex; flex-direction: column; gap: 16px; }
    .settlement-arrow {
      display: flex; align-items: center; gap: 16px; padding: 20px;
      background: var(--bg-primary); border-radius: var(--radius-md);
      flex-wrap: wrap; border: 1px solid var(--border); transition: var(--transition);
    }
    .settlement-arrow:hover { box-shadow: var(--shadow-md); border-color: var(--primary); }
    .settle-from, .settle-to { display: flex; align-items: center; gap: 12px; min-width: 160px; }
    .settle-to { flex-direction: row-reverse; }
    .settle-center { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 120px; }
    .settle-amount-badge { background: var(--gradient-primary); color: white; padding: 4px 14px; border-radius: 999px; font-weight: 700; font-size: .95rem; }
    .settle-line { font-size: 1.2rem; color: var(--primary); }
    .settle-actions { display: flex; flex-direction: column; gap: 8px; margin-left: auto; }
    .btn-ghost {
      background: transparent;
      border: 1px solid var(--border);
      color: var(--text-secondary);
      padding: 8px 16px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      font-size: .85rem;
      transition: var(--transition);
    }
    .btn-ghost:hover { background: var(--bg-secondary); color: var(--text-primary); }
    .btn-ghost:disabled, .btn-success:disabled { opacity: 0.6; cursor: not-allowed; }

    /* Toast */
    .toast {
      position: fixed; top: 24px; right: 24px; z-index: 9999;
      padding: 14px 24px; border-radius: var(--radius-md);
      font-weight: 600; font-size: .95rem;
      box-shadow: var(--shadow-lg);
      animation: slideIn .3s ease;
    }
    .toast-success { background: #11998e; color: white; }
    .toast-error   { background: #e53e3e; color: white; }
    @keyframes slideIn { from { transform: translateX(120%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }

    @media (max-width: 768px) {
      .settle-from, .settle-to { min-width: 0; }
      .settle-center { min-width: 0; }
      .settle-actions { flex-direction: row; margin-left: 0; width: 100%; }
    }
  `]
})
export class SettlementsComponent implements OnInit {
  groups: any[] = [];
  settlements: any;
  selectedGroupId = '';
  loading = false;
  processingIdx: number | null = null;
  toast: { type: 'success' | 'error'; message: string } | null = null;

  constructor(
    private groupService: GroupService,
    private settlementService: SettlementService
  ) {}

  ngOnInit() {
    this.groupService.getMyGroups().subscribe(res => this.groups = res.data || []);
    this.loadRazorpayScript();
  }

  /** Dynamically injects the Razorpay checkout script */
  private loadRazorpayScript(): Promise<void> {
    return new Promise(resolve => {
      if ((window as any).Razorpay) { resolve(); return; }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve();
      script.onerror = () => resolve(); // resolve even on failure — fallback to manual
      document.head.appendChild(script);
    });
  }

  loadSettlements() {
    if (!this.selectedGroupId) return;
    this.loading = true;
    this.settlementService.getSettlements(Number(this.selectedGroupId)).subscribe({
      next: res => { this.settlements = res.data; this.loading = false; },
      error: err => {
        this.loading = false;
        this.showToast('error', 'Failed to load settlements: ' + (err.error?.message || err.message));
      }
    });
  }

  /** Razorpay online payment */
  payNow(suggestion: any, idx: number) {
    if (!(window as any).Razorpay) {
      this.showToast('error', 'Razorpay not loaded. Use "Mark as Paid" for manual settlement.');
      return;
    }
    this.processingIdx = idx;
    this.settlementService.createPaymentOrder({
      payeeId: suggestion.to.id,
      groupId: Number(this.selectedGroupId),
      amount: suggestion.amount
    }).subscribe({
      next: res => {
        const order = res.data;
        const options = {
          key: order.razorpayKeyId,
          amount: Math.round(order.amount * 100),
          currency: 'INR',
          name: 'SplitWise',
          description: `Pay ${order.recipientName}`,
          order_id: order.razorpayOrderId,
          handler: (response: any) => {
            this.settlementService.verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              paymentId: order.paymentId
            }).subscribe({
              next: () => {
                this.processingIdx = null;
                this.showToast('success', 'Payment successful! Balances updated.');
                this.loadSettlements();
              },
              error: () => {
                this.processingIdx = null;
                this.showToast('error', 'Payment verification failed. Contact support.');
              }
            });
          },
          modal: { ondismiss: () => { this.processingIdx = null; } }
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', () => {
          this.processingIdx = null;
          this.showToast('error', 'Payment failed. Try again or use manual settlement.');
        });
        rzp.open();
      },
      error: err => {
        this.processingIdx = null;
        this.showToast('error', 'Could not create payment order: ' + (err.error?.message || 'Server error'));
      }
    });
  }

  /** Manual / cash settlement — no Razorpay required */
  markAsPaid(suggestion: any, idx: number) {
    if (!confirm(`Confirm: ${suggestion.from.name} paid ₹${suggestion.amount} to ${suggestion.to.name}?`)) return;
    this.processingIdx = idx;
    this.settlementService.markAsPaid({
      payeeId: suggestion.to.id,
      groupId: Number(this.selectedGroupId),
      amount: suggestion.amount,
      notes: 'Manual settlement'
    }).subscribe({
      next: () => {
        this.processingIdx = null;
        this.showToast('success', 'Settlement recorded! Balances updated.');
        this.loadSettlements();
      },
      error: err => {
        this.processingIdx = null;
        this.showToast('error', 'Failed to record settlement: ' + (err.error?.message || 'Server error'));
      }
    });
  }

  private showToast(type: 'success' | 'error', message: string) {
    this.toast = { type, message };
    setTimeout(() => this.toast = null, 4000);
  }
}
