import { Component, OnInit, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AnalyticsService } from '../../core/services/analytics.service';
import { GroupService } from '../../core/services/group.service';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="animate-fade-in">
      <div class="page-header mb-24">
        <div>
          <h1>Analytics</h1>
          <p>Spending insights and trends</p>
        </div>
        <div class="flex gap-12">
          <select class="form-control" [(ngModel)]="selectedGroupId"
                  (change)="loadAnalytics()" id="analytics-group" style="width:200px">
            <option value="">All Groups</option>
            <option *ngFor="let g of groups" [value]="g.id">{{ g.name }}</option>
          </select>
        </div>
      </div>

      <div *ngIf="loading" style="display:flex;justify-content:center;padding:60px">
        <div class="spinner"></div>
      </div>

      <div *ngIf="!loading && summary" class="analytics-body">
        <!-- Stats Row -->
        <div class="grid-3 mb-24">
          <div class="stat-card card">
            <div class="stat-icon">💸</div>
            <div class="stat-label">Total Spent</div>
            <div class="stat-val">₹{{ summary.totalSpent | number:'1.2-2' }}</div>
          </div>
          <div class="stat-card card">
            <div class="stat-icon">📈</div>
            <div class="stat-label">Monthly Avg</div>
            <div class="stat-val">₹{{ monthlyAvg | number:'1.2-2' }}</div>
          </div>
          <div class="stat-card card">
            <div class="stat-icon">📊</div>
            <div class="stat-label">Top Category</div>
            <div class="stat-val" style="font-size:1.2rem">{{ topCategory }}</div>
          </div>
        </div>

        <!-- Charts -->
        <div class="charts-grid">
          <div class="card">
            <h3 class="mb-16">Monthly Spending Trend</h3>
            <canvas #trendChart id="trend-chart"></canvas>
          </div>
          <div class="card">
            <h3 class="mb-16">Category Breakdown</h3>
            <canvas #categoryChart id="category-chart"></canvas>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 16px; }
    .page-header p { color: var(--text-secondary); margin-top: 4px; }
    .stat-card { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 8px; }
    .stat-icon { font-size: 1.75rem; }
    .stat-label { font-size: .75rem; text-transform: uppercase; letter-spacing: .08em; color: var(--text-muted); }
    .stat-val { font-size: 1.5rem; font-weight: 800; font-family: var(--font-display); }
    .charts-grid { display: grid; grid-template-columns: 1.5fr 1fr; gap: 24px; }
    @media (max-width: 1024px) { .charts-grid { grid-template-columns: 1fr; } }
  `]
})
export class AnalyticsComponent implements OnInit, AfterViewInit {
  @ViewChild('trendChart') trendChartRef!: ElementRef;
  @ViewChild('categoryChart') categoryChartRef!: ElementRef;
  groups: any[] = [];
  summary: any;
  selectedGroupId = '';
  loading = true;
  trendChart?: Chart;
  categoryChart?: Chart;

  constructor(private analyticsService: AnalyticsService, private groupService: GroupService) {}

  ngOnInit() {
    this.groupService.getMyGroups().subscribe(res => { this.groups = res.data || []; });
    this.loadAnalytics();
  }

  ngAfterViewInit() { if (this.summary) this.renderCharts(); }

  loadAnalytics() {
    this.loading = true;
    this.analyticsService.getSummary(this.selectedGroupId ? Number(this.selectedGroupId) : undefined).subscribe(res => {
      this.summary = res.data;
      this.loading = false;
      setTimeout(() => this.renderCharts(), 100);
    });
  }

  get monthlyAvg(): number {
    const trends: any[] = this.summary?.monthlyTrends || [];
    if (!trends.length) return 0;
    const total = trends.reduce((s: number, t: any) => s + t.amount, 0);
    return total / trends.length;
  }

  get topCategory(): string {
    const breakdown = this.summary?.categoryBreakdown || {};
    let top = '', max = 0;
    Object.entries(breakdown).forEach(([k, v]: any) => { if (v > max) { max = v; top = k; } });
    const icons: any = { FOOD:'🍔',TRANSPORT:'🚗',GROCERIES:'🛒',ENTERTAINMENT:'🎬',OTHER:'💸', UTILITIES:'⚡', ACCOMMODATION:'🏨' };
    return top ? `${icons[top] ?? '💸'} ${top}` : 'None';
  }

  renderCharts() {
    const trends: any[] = this.summary?.monthlyTrends || [];
    const breakdown = this.summary?.categoryBreakdown || {};

    if (this.trendChart) this.trendChart.destroy();
    if (this.categoryChart) this.categoryChart.destroy();

    if (this.trendChartRef?.nativeElement && trends.length) {
      this.trendChart = new Chart(this.trendChartRef.nativeElement, {
        type: 'line',
        data: {
          labels: trends.map(t => t.month),
          datasets: [{
            label: 'Spending (₹)',
            data: trends.map(t => t.amount),
            borderColor: '#667eea',
            backgroundColor: 'rgba(102,126,234,0.12)',
            borderWidth: 3,
            pointBackgroundColor: '#667eea',
            pointRadius: 5,
            fill: true,
            tension: 0.4,
          }]
        },
        options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
      });
    }

    if (this.categoryChartRef?.nativeElement && Object.keys(breakdown).length) {
      const colors = ['#667eea','#764ba2','#11998e','#e53e3e','#f6ad55','#f953c6','#63b3ed','#38ef7d'];
      this.categoryChart = new Chart(this.categoryChartRef.nativeElement, {
        type: 'doughnut',
        data: {
          labels: Object.keys(breakdown),
          datasets: [{ data: Object.values(breakdown) as number[], backgroundColor: colors, borderWidth: 0 }]
        },
        options: { responsive: true, plugins: { legend: { position: 'bottom' } }, cutout: '65%' }
      });
    }
  }
}
