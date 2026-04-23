import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ExpenseService } from '../../../core/services/expense.service';
import { GroupService } from '../../../core/services/group.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-expense-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div class="animate-fade-in">
      <div class="page-header mb-24">
        <div>
          <h1>{{ isEdit ? 'Edit Expense' : 'Add New Expense' }}</h1>
          <p>{{ isEdit ? 'Update expense details' : 'Split an expense with your group' }}</p>
        </div>
        <div class="ai-tools">
          <button class="btn btn-ghost" (click)="showAiInput = !showAiInput" id="btn-ai-parse">
            🤖 AI Parse
          </button>
          <button class="btn btn-ghost" (click)="startVoiceInput()" id="btn-voice"
                  [class.recording]="isRecording">
            🎙️ {{ isRecording ? 'Listening...' : 'Voice' }}
          </button>
          <label class="btn btn-ghost" for="receipt-upload" id="btn-ocr">
            📷 Receipt OCR
            <input type="file" id="receipt-upload" hidden accept="image/*" (change)="onReceiptUpload($event)" />
          </label>
        </div>
      </div>

      <!-- AI Text Input -->
      <div class="ai-panel card mb-24" *ngIf="showAiInput">
        <div class="ai-header">
          <span>🤖</span>
          <h3>AI Expense Parser</h3>
        </div>
        <p class="text-sm mb-16">Try: <em>"Pizza ₹800 for dinner with team"</em> or <em>"Uber 250 to airport"</em></p>
        <div class="flex gap-12">
          <input class="form-control" [(ngModel)]="aiText" placeholder="Describe the expense..." id="ai-input" />
          <button class="btn btn-primary" (click)="parseAiText()" id="btn-parse">Parse →</button>
        </div>
        <div class="ai-result mt-16" *ngIf="aiParsed">
          <div class="badge badge-success">✓ Parsed with {{ aiParsed.confidence }} confidence</div>
          <div class="parsed-fields">
            <span>📝 {{ aiParsed.description }}</span>
            <span>💰 ₹{{ aiParsed.amount }}</span>
            <span>🏷️ {{ aiParsed.category }}</span>
          </div>
          <button class="btn btn-success btn-sm mt-8" (click)="applyAiParsed()" id="btn-apply-ai">Apply to Form</button>
        </div>
      </div>

      <div class="expense-form-grid">
        <form [formGroup]="expenseForm" (ngSubmit)="onSubmit()" class="expense-form-card card">

          <!-- Group & Description -->
          <div class="form-section">
            <h4 class="section-title">Basic Info</h4>
            <div class="form-group">
              <label class="form-label">Group *</label>
              <select class="form-control" formControlName="groupId" id="expense-group">
                <option value="">Select a group</option>
                <option *ngFor="let g of groups" [value]="g.id">{{ g.name }}</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Description *</label>
              <input class="form-control" type="text" formControlName="description"
                     placeholder="e.g. Pizza for dinner" id="expense-desc" />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Amount (₹) *</label>
                <input class="form-control" type="number" formControlName="totalAmount"
                       placeholder="0.00" min="0.01" step="0.01" id="expense-amount" />
              </div>
              <div class="form-group">
                <label class="form-label">Category</label>
                <select class="form-control" formControlName="category" id="expense-category">
                  <option *ngFor="let c of categories" [value]="c.value">{{ c.icon }} {{ c.label }}</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Paid By *</label>
              <select class="form-control" formControlName="paidById" id="expense-paid-by">
                <option *ngFor="let m of groupMembers" [value]="m.user.id">{{ m.user.name }}</option>
              </select>
            </div>
          </div>

          <!-- Split Type -->
          <div class="form-section">
            <h4 class="section-title">Split Type</h4>
            <div class="split-type-tabs">
              <button type="button" *ngFor="let st of splitTypes" class="split-tab"
                      [class.active]="expenseForm.get('splitType')?.value === st.value"
                      (click)="setSplitType(st.value)" [id]="'split-' + st.value">
                {{ st.icon }} {{ st.label }}
              </button>
            </div>

            <!-- Equal Split — members checklist -->
            <div class="members-split" *ngIf="expenseForm.get('splitType')?.value === 'EQUAL'">
              <p class="text-sm mb-8">Select who's included:</p>
              <div class="member-checkbox" *ngFor="let m of groupMembers">
                <label class="checkbox-label">
                  <input type="checkbox" [value]="m.user.id" (change)="onMemberToggle($event, m.user.id)" [checked]="isSelected(m.user.id)" [id]="'member-' + m.user.id" />
                  <div class="avatar avatar-sm" [style.background]="'#667eea'">{{ m.user.name.charAt(0) }}</div>
                  {{ m.user.name }}
                </label>
                <span class="equal-share" *ngIf="isSelected(m.user.id) && expenseForm.get('totalAmount')?.value">
                  ₹{{ getEqualShare() | number:'1.2-2' }}
                </span>
              </div>
            </div>

            <!-- Unequal Split -->
            <div class="unequal-split" *ngIf="expenseForm.get('splitType')?.value === 'UNEQUAL'">
              <div class="split-row" *ngFor="let m of groupMembers">
                <div class="flex items-center gap-8">
                  <div class="avatar avatar-sm" [style.background]="'#764ba2'">{{ m.user.name.charAt(0) }}</div>
                  <span>{{ m.user.name }}</span>
                </div>
                <input class="form-control split-input" type="number" placeholder="0.00" min="0" step="0.01"
                       [(ngModel)]="unequalAmounts[m.user.id]" [ngModelOptions]="{standalone: true}"
                       [id]="'unequal-' + m.user.id" />
              </div>
              <div class="split-total" [class.error]="!unequalTotalValid">
                Total: ₹{{ getUnequalTotal() | number:'1.2-2' }} / ₹{{ expenseForm.get('totalAmount')?.value || 0 | number:'1.2-2' }}
              </div>
            </div>

            <!-- Percentage Split -->
            <div class="pct-split" *ngIf="expenseForm.get('splitType')?.value === 'PERCENTAGE'">
              <div class="split-row" *ngFor="let m of groupMembers">
                <div class="flex items-center gap-8">
                  <div class="avatar avatar-sm" [style.background]="'#11998e'">{{ m.user.name.charAt(0) }}</div>
                  <span>{{ m.user.name }}</span>
                </div>
                <div class="pct-input-group">
                  <input class="form-control split-input" type="number" placeholder="0" min="0" max="100"
                         [(ngModel)]="percentages[m.user.id]" [ngModelOptions]="{standalone: true}"
                         [id]="'pct-' + m.user.id" />
                  <span class="pct-sign">%</span>
                </div>
              </div>
              <div class="split-total" [class.error]="!pctTotalValid">
                Total: {{ getPctTotal() }}% / 100%
              </div>
            </div>
          </div>

          <!-- Options -->
          <div class="form-section">
            <div class="form-row">
              <label class="toggle-label">
                <input type="checkbox" formControlName="isPrivate" id="expense-private" />
                <span>Private expense</span>
              </label>
              <label class="toggle-label">
                <input type="checkbox" formControlName="isRecurring" id="expense-recurring" />
                <span>Recurring monthly</span>
              </label>
            </div>
            <div class="form-group">
              <label class="form-label">Notes</label>
              <textarea class="form-control" formControlName="notes" rows="2"
                        placeholder="Optional notes..." id="expense-notes"></textarea>
            </div>
          </div>

          <div class="form-actions">
            <button type="button" class="btn btn-ghost" routerLink="/groups" id="btn-cancel">Cancel</button>
            <button type="submit" class="btn btn-primary" id="btn-submit-expense"
                    [disabled]="expenseForm.invalid || loading">
              <span class="spinner" *ngIf="loading" style="width:16px;height:16px;"></span>
              {{ loading ? 'Saving...' : isEdit ? 'Update Expense' : 'Add Expense' }}
            </button>
          </div>

          <div class="error-message" *ngIf="error">{{ error }}</div>
        </form>

        <!-- Preview -->
        <div class="preview-card card" *ngIf="expenseForm.get('totalAmount')?.value">
          <h4>Split Preview</h4>
          <div class="preview-amount" style="text-align:center;padding:20px 0">
            <div style="font-size:2rem;font-weight:800;color:var(--primary);font-family:var(--font-display)">
              ₹{{ expenseForm.get('totalAmount')?.value | number:'1.2-2' }}
            </div>
            <div class="text-sm opacity-60">{{ expenseForm.get('splitType')?.value }} split</div>
          </div>
          <div class="preview-splits">
            <div class="preview-item" *ngFor="let m of getPreviewSplits()">
              <div class="flex items-center gap-8">
                <div class="avatar avatar-sm" [style.background]="'#667eea'">{{ m.name.charAt(0) }}</div>
                <span class="text-sm font-semibold">{{ m.name }}</span>
              </div>
              <span class="font-bold" style="color:var(--primary)">₹{{ m.amount | number:'1.2-2' }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 16px; }
    .page-header p { color: var(--text-secondary); margin-top: 4px; }
    .ai-tools { display: flex; gap: 8px; flex-wrap: wrap; }

    .ai-panel { border: 2px solid var(--primary); background: rgba(102,126,234,.04); }
    .ai-header { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
    .ai-header h3 { font-size: 1rem; }
    .ai-result { background: var(--bg-primary); padding: 12px; border-radius: var(--radius-sm); }
    .parsed-fields { display: flex; gap: 16px; margin-top: 8px; font-size: .875rem; color: var(--text-secondary); }

    .expense-form-grid { display: grid; grid-template-columns: 1.3fr 0.7fr; gap: 24px; align-items: start; }
    .expense-form-card {}
    .form-section { margin-bottom: 28px; }
    .section-title { font-size: .875rem; font-weight: 700; text-transform: uppercase; letter-spacing: .1em; color: var(--text-muted); margin-bottom: 16px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

    .split-type-tabs { display: flex; gap: 8px; margin-bottom: 20px; flex-wrap: wrap; }
    .split-tab { padding: 8px 16px; border: 2px solid var(--border); border-radius: 999px; background: none; cursor: pointer; font-size: .875rem; font-weight: 600; color: var(--text-secondary); transition: var(--transition); }
    .split-tab.active { border-color: var(--primary); color: var(--primary); background: rgba(102,126,234,.08); }

    .members-split, .unequal-split, .pct-split { display: flex; flex-direction: column; gap: 8px; }
    .member-checkbox { display: flex; align-items: center; justify-content: space-between; padding: 8px 12px; background: var(--bg-primary); border-radius: var(--radius-sm); }
    .checkbox-label { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: .9rem; }
    .checkbox-label input { width: 16px; height: 16px; cursor: pointer; }
    .equal-share { font-weight: 600; color: var(--primary); font-size: .9rem; }
    .split-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 12px; background: var(--bg-primary); border-radius: var(--radius-sm); }
    .split-input { width: 120px; padding: 6px 10px; font-size: .9rem; }
    .split-total { text-align: right; font-size: .875rem; color: var(--text-muted); padding-top: 4px; }
    .split-total.error { color: var(--danger); }
    .pct-input-group { display: flex; align-items: center; gap: 4px; }
    .pct-sign { color: var(--text-muted); font-weight: 600; }

    .toggle-label { display: flex; align-items: center; gap: 8px; cursor: pointer; font-size: .9rem; color: var(--text-secondary); }

    .form-actions { display: flex; gap: 12px; justify-content: flex-end; padding-top: 16px; border-top: 1px solid var(--border); margin-top: 16px; }
    .error-message { background: rgba(229,62,62,.1); color: var(--danger); padding: 10px 14px; border-radius: var(--radius-sm); font-size: .875rem; margin-top: 12px; }

    .preview-card h4 { font-size: 1rem; margin-bottom: 8px; }
    .preview-splits { display: flex; flex-direction: column; gap: 8px; }
    .preview-item { display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; background: var(--bg-primary); border-radius: var(--radius-sm); }

    .btn-sm { padding: 6px 12px; font-size: .8rem; }
    .recording { animation: pulse 1.5s infinite; }

    @media (max-width: 1024px) { .expense-form-grid { grid-template-columns: 1fr; } }
    @media (max-width: 768px) { .form-row { grid-template-columns: 1fr; } }
  `]
})
export class ExpenseFormComponent implements OnInit {
  expenseForm: FormGroup;
  groups: any[] = [];
  groupMembers: any[] = [];
  selectedMemberIds: number[] = [];
  unequalAmounts: { [key: number]: number } = {};
  percentages: { [key: number]: number } = {};
  loading = false;
  error = '';
  isEdit = false;
  showAiInput = false;
  aiText = '';
  aiParsed: any = null;
  isRecording = false;
  recognition: any;

  categories = [
    { value: 'FOOD', label: 'Food', icon: '🍔' },
    { value: 'TRANSPORT', label: 'Transport', icon: '🚗' },
    { value: 'ACCOMMODATION', label: 'Accommodation', icon: '🏨' },
    { value: 'ENTERTAINMENT', label: 'Entertainment', icon: '🎬' },
    { value: 'GROCERIES', label: 'Groceries', icon: '🛒' },
    { value: 'UTILITIES', label: 'Utilities', icon: '⚡' },
    { value: 'HEALTH', label: 'Health', icon: '💊' },
    { value: 'RENT', label: 'Rent', icon: '🏠' },
    { value: 'SUBSCRIPTION', label: 'Subscription', icon: '📱' },
    { value: 'TRAVEL', label: 'Travel', icon: '✈️' },
    { value: 'OTHER', label: 'Other', icon: '💸' },
  ];

  splitTypes = [
    { value: 'EQUAL', label: 'Equal', icon: '⚖️' },
    { value: 'UNEQUAL', label: 'Unequal', icon: '📊' },
    { value: 'PERCENTAGE', label: 'Percentage', icon: '%' },
  ];

  constructor(
    private fb: FormBuilder,
    private expenseService: ExpenseService,
    private groupService: GroupService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.expenseForm = this.fb.group({
      groupId: ['', Validators.required],
      description: ['', Validators.required],
      totalAmount: ['', [Validators.required, Validators.min(0.01)]],
      paidById: [this.authService.getCurrentUser()?.id, Validators.required],
      category: ['OTHER'],
      splitType: ['EQUAL'],
      isPrivate: [false],
      isRecurring: [false],
      notes: ['']
    });
  }

  ngOnInit() {
    const groupIdParam = this.route.snapshot.queryParamMap.get('groupId');
    this.groupService.getMyGroups().subscribe(res => {
      this.groups = res.data || [];
      if (groupIdParam) {
        this.expenseForm.patchValue({ groupId: Number(groupIdParam) });
        this.onGroupChange(Number(groupIdParam));
      }
    });
    this.expenseForm.get('groupId')?.valueChanges.subscribe(gid => { if (gid) this.onGroupChange(gid); });
  }

  onGroupChange(groupId: number) {
    this.groupService.getGroup(groupId).subscribe(res => {
      this.groupMembers = res.data?.members || [];
      this.selectedMemberIds = this.groupMembers.map((m: any) => m.user.id);
    });
  }

  setSplitType(type: string) { this.expenseForm.patchValue({ splitType: type }); }
  onMemberToggle(event: any, userId: number) {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked && !this.selectedMemberIds.includes(userId)) this.selectedMemberIds.push(userId);
    else this.selectedMemberIds = this.selectedMemberIds.filter(id => id !== userId);
  }
  isSelected(userId: number) { return this.selectedMemberIds.includes(userId); }
  getEqualShare(): number {
    const total = this.expenseForm.get('totalAmount')?.value || 0;
    return this.selectedMemberIds.length ? total / this.selectedMemberIds.length : 0;
  }
  getUnequalTotal(): number { return Object.values(this.unequalAmounts).reduce((a, b) => a + (b || 0), 0); }
  get unequalTotalValid(): boolean {
    const total = this.expenseForm.get('totalAmount')?.value || 0;
    return Math.abs(this.getUnequalTotal() - total) < 0.01;
  }
  getPctTotal(): number { return Object.values(this.percentages).reduce((a, b) => a + (b || 0), 0); }
  get pctTotalValid(): boolean { return Math.abs(this.getPctTotal() - 100) < 0.01; }

  parseAiText() {
    if (!this.aiText.trim()) return;
    this.expenseService.parseText(this.aiText).subscribe(res => this.aiParsed = res.data);
  }

  applyAiParsed() {
    if (!this.aiParsed) return;
    this.expenseForm.patchValue({
      description: this.aiParsed.description,
      totalAmount: this.aiParsed.amount,
      category: this.aiParsed.category
    });
    this.showAiInput = false;
  }

  onReceiptUpload(event: any) {
    const file = event.target.files?.[0];
    if (!file) return;
    this.expenseService.parseReceipt(file).subscribe(res => {
      this.aiParsed = res.data;
      this.showAiInput = true;
    });
  }

  startVoiceInput() {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) { alert('Voice input not supported in this browser'); return; }
    this.recognition = new SpeechRecognition();
    this.recognition.lang = 'en-US';
    this.recognition.continuous = false;
    this.recognition.onstart = () => this.isRecording = true;
    this.recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      this.aiText = text;
      this.isRecording = false;
      this.showAiInput = true;
      this.parseAiText();
    };
    this.recognition.onerror = () => this.isRecording = false;
    this.recognition.onend = () => this.isRecording = false;
    this.recognition.start();
  }

  getPreviewSplits(): { name: string; amount: number }[] {
    const type = this.expenseForm.get('splitType')?.value;
    const total = parseFloat(this.expenseForm.get('totalAmount')?.value) || 0;
    const equalShare = this.getEqualShare();

    if (type === 'EQUAL') {
      return this.groupMembers.filter(m => this.isSelected(m.user.id)).map(m => ({ name: m.user.name, amount: equalShare }));
    } else if (type === 'UNEQUAL') {
      return this.groupMembers.filter(m => this.unequalAmounts[m.user.id] > 0).map(m => ({ name: m.user.name, amount: this.unequalAmounts[m.user.id] }));
    } else {
      return this.groupMembers.filter(m => this.percentages[m.user.id] > 0).map(m => ({ name: m.user.name, amount: total * this.percentages[m.user.id] / 100 }));
    }
  }

  onSubmit() {
    if (this.expenseForm.invalid) return;
    this.loading = true;
    this.error = '';
    const type = this.expenseForm.get('splitType')?.value;
    const payload: any = { ...this.expenseForm.value };

    if (type === 'EQUAL') payload.splitUserIds = this.selectedMemberIds;
    else if (type === 'UNEQUAL') payload.unequalSplits = this.unequalAmounts;
    else payload.percentageSplits = this.percentages;

    this.expenseService.createExpense(payload).subscribe({
      next: () => this.router.navigate(['/groups', payload.groupId]),
      error: err => { this.error = err.error?.message || 'Failed to add expense'; this.loading = false; }
    });
  }
}
