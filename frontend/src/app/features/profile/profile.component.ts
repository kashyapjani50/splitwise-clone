import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="animate-fade-in">
      <h1 class="mb-24">Profile Settings</h1>

      <div class="profile-grid">
        <div class="card profile-card">
          <div class="profile-avatar-section">
            <div class="avatar avatar-xl profile-avatar" [style.background]="'var(--gradient-primary)'">
              {{ user?.name?.charAt(0)?.toUpperCase() }}
            </div>
            <div>
              <h2>{{ user?.name }}</h2>
              <p class="text-sm opacity-60">{{ user?.email }}</p>
            </div>
          </div>

          <hr />

          <div class="form-group">
            <label class="form-label">Full Name</label>
            <input class="form-control" [(ngModel)]="editName" id="profile-name" />
          </div>
          <div class="form-group">
            <label class="form-label">Phone</label>
            <input class="form-control" [(ngModel)]="editPhone" id="profile-phone" placeholder="+91 ..." />
          </div>

          <button class="btn btn-primary" (click)="save()" id="btn-save-profile">
            Save Changes
          </button>
          <div class="success-msg" *ngIf="saved">✅ Profile updated!</div>
        </div>

        <div class="card settings-card">
          <h3 class="mb-16">Preferences</h3>

          <div class="pref-item">
            <div>
              <div class="font-semibold">Dark Mode</div>
              <div class="text-xs opacity-60">Switch between light and dark theme</div>
            </div>
            <label class="toggle-switch">
              <input type="checkbox" [checked]="themeService.dark" (change)="themeService.toggle()" id="toggle-dark" />
              <span class="slider"></span>
            </label>
          </div>

          <div class="pref-item">
            <div>
              <div class="font-semibold">Currency</div>
              <div class="text-xs opacity-60">Display currency for amounts</div>
            </div>
            <select class="form-control" style="width:80px" id="currency-select">
              <option>₹ INR</option>
              <option>$ USD</option>
              <option>€ EUR</option>
            </select>
          </div>

          <hr />
          <h3 class="mb-16 mt-16">Danger Zone</h3>
          <button class="btn btn-danger" style="width:100%" id="btn-logout-profile"
                  (click)="authService.logout()">
            🚪 Logout
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    h1 { margin-bottom: 0; }
    .profile-grid { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 24px; }
    .profile-avatar-section { display: flex; align-items: center; gap: 20px; margin-bottom: 24px; }
    .profile-avatar { font-family: var(--font-display); font-size: 2rem; }

    .pref-item { display: flex; align-items: center; justify-content: space-between; padding: 14px 0; border-bottom: 1px solid var(--border); }
    .pref-item:last-of-type { border-bottom: none; }
    .pref-item .text-xs { margin-top: 4px; }

    .toggle-switch { position: relative; display: inline-block; width: 48px; height: 26px; }
    .toggle-switch input { opacity: 0; width: 0; height: 0; }
    .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background: var(--border); border-radius: 34px; transition: .3s; }
    .slider:before { position: absolute; content: ""; height: 20px; width: 20px; left: 3px; bottom: 3px; background: white; border-radius: 50%; transition: .3s; }
    input:checked + .slider { background: var(--primary); }
    input:checked + .slider:before { transform: translateX(22px); }

    .success-msg { color: var(--success); margin-top: 12px; font-size: .9rem; }
    .btn-danger { background: var(--gradient-danger); color: white; border: none; cursor: pointer; }

    @media (max-width: 768px) { .profile-grid { grid-template-columns: 1fr; } }
  `]
})
export class ProfileComponent implements OnInit {
  user = this.authService.getCurrentUser();
  editName = this.user?.name || '';
  editPhone = this.user?.phone || '';
  saved = false;

  constructor(public authService: AuthService, public themeService: ThemeService) {}
  ngOnInit() {}

  save() {
    this.authService.updateProfile(this.editName, this.editPhone).subscribe(() => {
      this.user = this.authService.getCurrentUser();
      this.saved = true;
      setTimeout(() => this.saved = false, 3000);
    });
  }
}
