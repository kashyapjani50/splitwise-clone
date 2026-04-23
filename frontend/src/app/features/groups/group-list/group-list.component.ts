import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { GroupService } from '../../../core/services/group.service';
import { Store } from '@ngrx/store';
import * as GroupActions from '../../../store/groups/group.actions';

@Component({
  selector: 'app-group-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="animate-fade-in">
      <div class="page-header mb-24">
        <div>
          <h1>My Groups</h1>
          <p>Manage your shared expense groups</p>
        </div>
        <button class="btn btn-primary" (click)="showCreate = true" id="btn-create-group">
          ＋ New Group
        </button>
      </div>

      <!-- Create Group Modal -->
      <div class="modal-overlay" *ngIf="showCreate" (click)="showCreate = false">
        <div class="modal animate-scale-in" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Create New Group</h3>
            <button class="modal-close" (click)="showCreate = false">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">Group Name *</label>
              <input class="form-control" [(ngModel)]="newGroup.name" placeholder="e.g. Goa Trip" id="new-group-name" />
            </div>
            <div class="form-group">
              <label class="form-label">Description</label>
              <input class="form-control" [(ngModel)]="newGroup.description" placeholder="Optional" id="new-group-desc" />
            </div>
            <div class="form-group">
              <label class="form-label">Group Type</label>
              <div class="type-selector">
                <button *ngFor="let t of groupTypes" class="type-btn"
                        [class.selected]="newGroup.type === t.value"
                        (click)="newGroup.type = t.value" [id]="'type-' + t.value">
                  {{ t.icon }} {{ t.label }}
                </button>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-ghost" (click)="showCreate = false">Cancel</button>
            <button class="btn btn-primary" (click)="createGroup()" id="btn-confirm-create" [disabled]="!newGroup.name">
              Create Group
            </button>
          </div>
        </div>
      </div>

      <!-- Groups Grid -->
      <div *ngIf="loading" class="groups-loading">
        <div class="spinner" style="margin:auto"></div>
      </div>

      <div class="groups-grid" *ngIf="!loading">
        <a class="group-card animate-fade-in" *ngFor="let group of groups"
           [routerLink]="['/groups', group.id]" [id]="'group-card-' + group.id">
          <div class="group-card-header" [style.background]="getGroupGradient(group.type)">
            <div class="group-type-icon">{{ getGroupIcon(group.type) }}</div>
            <div class="group-badge">{{ group.type }}</div>
          </div>
          <div class="group-card-body">
            <h3>{{ group.name }}</h3>
            <p *ngIf="group.description">{{ group.description }}</p>
            <div class="group-stats">
              <div class="stat">
                <span class="stat-value">{{ group.memberCount }}</span>
                <span class="stat-label">Members</span>
              </div>
              <div class="stat-divider"></div>
              <div class="stat">
                <span class="stat-value">{{ group.createdAt | date:'MMM y' }}</span>
                <span class="stat-label">Created</span>
              </div>
            </div>
            <div class="member-avatars">
              <div class="avatar avatar-sm" *ngFor="let m of group.members?.slice(0,4)"
                   [style.background]="getAvatarColor(m.user?.name)"
                   [title]="m.user?.name">
                {{ m.user?.name?.charAt(0)?.toUpperCase() }}
              </div>
              <div class="avatar avatar-sm more-avatar" *ngIf="group.memberCount > 4">
                +{{ group.memberCount - 4 }}
              </div>
            </div>
          </div>
        </a>

        <!-- Create group card -->
        <div class="group-card create-card" (click)="showCreate = true" id="create-group-card">
          <div class="create-icon">＋</div>
          <h3>Create New Group</h3>
          <p>Start splitting expenses</p>
        </div>
      </div>

      <div *ngIf="!loading && groups.length === 0" class="empty-state">
        <div class="icon">👥</div>
        <h3>No groups yet</h3>
        <p>Create your first group to start splitting expenses!</p>
        <button class="btn btn-primary" (click)="showCreate = true">Create Group</button>
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 16px;}
    .page-header p { color: var(--text-secondary); margin-top: 4px; }
    .groups-loading { display: flex; justify-content: center; padding: 80px; }

    .groups-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 20px;
    }
    .group-card {
      background: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      overflow: hidden;
      text-decoration: none;
      color: inherit;
      transition: var(--transition);
      cursor: pointer;
    }
    .group-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-lg);
      border-color: var(--primary);
    }
    .group-card-header {
      height: 100px;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      padding: 16px;
    }
    .group-type-icon { font-size: 2rem; }
    .group-badge {
      background: rgba(255,255,255,.2);
      color: white;
      font-size: .7rem;
      font-weight: 700;
      padding: 3px 8px;
      border-radius: 999px;
      letter-spacing: .05em;
    }
    .group-card-body { padding: 20px; }
    .group-card-body h3 { font-size: 1.1rem; margin-bottom: 4px; }
    .group-card-body p { font-size: .85rem; color: var(--text-muted); margin-bottom: 16px; }
    .group-stats { display: flex; align-items: center; gap: 16px; margin-bottom: 16px; }
    .stat { text-align: center; }
    .stat-value { display: block; font-weight: 700; font-size: 1.1rem; color: var(--text-primary); }
    .stat-label { font-size: .75rem; color: var(--text-muted); }
    .stat-divider { width: 1px; height: 30px; background: var(--border); }
    .member-avatars { display: flex; gap: -4px; }
    .member-avatars .avatar { border: 2px solid var(--bg-card); margin-left: -8px; }
    .member-avatars .avatar:first-child { margin-left: 0; }
    .more-avatar { background: var(--border) !important; color: var(--text-secondary) !important; font-size: .7rem !important; }

    .create-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
      border: 2px dashed var(--border);
      background: transparent;
      color: var(--text-muted);
      gap: 8px;
    }
    .create-card:hover { border-color: var(--primary); color: var(--primary); background: rgba(102,126,234,.04); }
    .create-icon { font-size: 2rem; width: 56px; height: 56px; background: var(--bg-primary); border-radius: 50%; display: flex; align-items: center; justify-content: center; }
    .create-card h3 { font-size: 1rem; }
    .create-card p { font-size: .85rem; }

    /* Modal */
    .modal-overlay {
      position: fixed; inset: 0;
      background: rgba(0,0,0,.5);
      backdrop-filter: blur(4px);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .modal {
      background: var(--bg-card);
      border-radius: var(--radius-xl);
      width: 100%;
      max-width: 480px;
      box-shadow: var(--shadow-lg);
    }
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24px 28px;
      border-bottom: 1px solid var(--border);
    }
    .modal-header h3 { font-size: 1.2rem; }
    .modal-close { background: none; border: none; font-size: 1.2rem; cursor: pointer; color: var(--text-muted); }
    .modal-body { padding: 24px 28px; }
    .modal-footer { padding: 20px 28px; border-top: 1px solid var(--border); display: flex; gap: 12px; justify-content: flex-end; }

    .type-selector { display: grid; grid-template-columns: repeat(3,1fr); gap: 8px; }
    .type-btn {
      padding: 8px 4px;
      border: 2px solid var(--border);
      border-radius: var(--radius-sm);
      background: none;
      cursor: pointer;
      font-size: .8rem;
      font-weight: 600;
      color: var(--text-secondary);
      transition: var(--transition);
    }
    .type-btn.selected { border-color: var(--primary); color: var(--primary); background: rgba(102,126,234,.08); }
    .type-btn:hover { border-color: var(--primary); }
  `]
})
export class GroupListComponent implements OnInit {
  groups: any[] = [];
  loading = true;
  showCreate = false;
  newGroup = { name: '', description: '', type: 'OTHER' };

  groupTypes = [
    { value: 'TRIP', label: 'Trip', icon: '✈️' },
    { value: 'HOME', label: 'Home', icon: '🏠' },
    { value: 'OFFICE', label: 'Office', icon: '💼' },
    { value: 'COUPLE', label: 'Couple', icon: '❤️' },
    { value: 'OTHER', label: 'Other', icon: '👥' },
  ];

  constructor(private groupService: GroupService, private store: Store) {}

  ngOnInit() { this.loadGroups(); }

  loadGroups() {
    this.loading = true;
    this.groupService.getMyGroups().subscribe(res => {
      this.groups = res.data || [];
      this.loading = false;
    });
  }

  createGroup() {
    if (!this.newGroup.name.trim()) return;
    this.groupService.createGroup(this.newGroup).subscribe(() => {
      this.showCreate = false;
      this.newGroup = { name: '', description: '', type: 'OTHER' };
      this.loadGroups();
    });
  }

  getGroupGradient(type: string): string {
    const m: any = {
      TRIP: 'linear-gradient(135deg,#667eea,#764ba2)',
      HOME: 'linear-gradient(135deg,#11998e,#38ef7d)',
      OFFICE: 'linear-gradient(135deg,#f953c6,#b91d73)',
      COUPLE: 'linear-gradient(135deg,#e53e3e,#fc8181)',
      OTHER: 'linear-gradient(135deg,#f6ad55,#f6e05e)',
    };
    return m[type] || m['OTHER'];
  }

  getGroupIcon(type: string) {
    const m: any = { TRIP: '✈️', HOME: '🏠', OFFICE: '💼', COUPLE: '❤️', OTHER: '👥' };
    return m[type] || '👥';
  }

  getAvatarColor(name = ''): string {
    const colors = ['#667eea','#11998e','#764ba2','#e53e3e','#f6ad55','#f953c6'];
    return colors[name.charCodeAt(0) % colors.length];
  }
}
