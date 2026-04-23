import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import * as AuthActions from '../../../store/auth/auth.actions';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-left">
        <div class="auth-brand">
          <div class="brand-icon">💰</div>
          <h1>SplitWise</h1>
          <p>Join thousands of people who split smarter</p>
        </div>
        <div class="features-list">
          <div class="feature-item"><span class="icon">✅</span><div><strong>Free Forever</strong><br><small>No hidden charges</small></div></div>
          <div class="feature-item"><span class="icon">🔒</span><div><strong>Secure</strong><br><small>Bank-grade JWT security</small></div></div>
          <div class="feature-item"><span class="icon">🌐</span><div><strong>Always in sync</strong><br><small>Real-time WebSocket updates</small></div></div>
        </div>
      </div>

      <div class="auth-right">
        <div class="auth-card animate-scale-in">
          <div class="auth-header">
            <h2>Create your account</h2>
            <p>Start splitting expenses in seconds</p>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-form">
            <div class="form-group">
              <label class="form-label">Full Name</label>
              <input class="form-control" type="text" formControlName="name"
                     placeholder="John Doe" id="register-name" />
            </div>
            <div class="form-group">
              <label class="form-label">Email Address</label>
              <input class="form-control" type="email" formControlName="email"
                     placeholder="you@example.com" id="register-email" />
            </div>
            <div class="form-group">
              <label class="form-label">Phone (optional)</label>
              <input class="form-control" type="tel" formControlName="phone"
                     placeholder="+91 98765 43210" id="register-phone" />
            </div>
            <div class="form-group">
              <label class="form-label">Password</label>
              <input class="form-control" type="password" formControlName="password"
                     placeholder="Min. 8 characters" id="register-password" />
            </div>

            <div class="password-strength" *ngIf="form.get('password')?.value">
              <div class="strength-bar">
                <div class="strength-fill" [style.width]="strengthPercent + '%'"
                     [class]="'s-' + strengthLabel"></div>
              </div>
              <small>{{ strengthLabel }}</small>
            </div>

            <div class="form-group">
              <label class="form-label">Confirm Password</label>
              <input class="form-control" type="password" formControlName="confirmPassword"
                     placeholder="••••••••" id="register-confirm-password" />
              <small class="field-error" *ngIf="form.errors?.['mismatch'] && form.get('confirmPassword')?.touched">
                Passwords do not match
              </small>
            </div>

            <div class="error-message" *ngIf="error">{{ error }}</div>

            <button type="submit" class="btn btn-primary w-full" id="register-submit"
                    [disabled]="loading || form.invalid">
              <span class="spinner" *ngIf="loading" style="width:20px;height:20px;"></span>
              {{ loading ? 'Creating account...' : 'Create Account' }}
            </button>
          </form>

          <div class="auth-footer">
            <p>Already have an account? <a routerLink="/auth/login" id="go-login">Sign in</a></p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-container { min-height: 100vh; display: flex; }
    .auth-left {
      flex: 1;
      background: linear-gradient(135deg,#11998e,#38ef7d);
      color: white;
      padding: 60px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      position: relative;
      overflow: hidden;
    }
    .auth-Brand,.brand-icon { margin-bottom: 12px; font-size: 3rem; }
    .auth-brand h1 { font-family: var(--font-display); font-size: 2.5rem; font-weight: 800; color: white; }
    .auth-brand p { color: rgba(255,255,255,.85); font-size: 1.1rem; }
    .features-list { display: flex; flex-direction: column; gap: 20px; margin-top: 40px; }
    .feature-item { display: flex; align-items: flex-start; gap: 16px; }
    .feature-item .icon { font-size: 1.5rem; }
    .feature-item strong { display: block; color: white; }
    .feature-item small { color: rgba(255,255,255,.75); font-size: .875rem; }

    .auth-right { width: 480px; display: flex; align-items: center; justify-content: center; background: var(--bg-primary); padding: 40px; }
    .auth-card { width: 100%; }
    .auth-header { margin-bottom: 28px; }
    .auth-header h2 { font-size: 1.75rem; margin-bottom: 6px; }
    .auth-header p { color: var(--text-secondary); }
    .auth-form .btn-primary { margin-top: 8px; padding: 14px; font-size: 1rem; }
    .field-error { color: var(--danger); font-size: .78rem; margin-top: 4px; display: block; }
    .error-message { background: rgba(229,62,62,.1); color: var(--danger); padding: 10px 14px; border-radius: var(--radius-sm); font-size: .875rem; margin-bottom: 12px; }
    .auth-footer { text-align: center; margin-top: 24px; color: var(--text-secondary); }
    .auth-footer a { color: var(--primary); font-weight: 600; }

    .password-strength { margin: -8px 0 16px; }
    .strength-bar { height: 4px; background: var(--border); border-radius: 2px; overflow: hidden; margin-bottom: 4px; }
    .strength-fill { height: 100%; border-radius: 2px; transition: width .3s, background .3s; }
    .s-Weak { background: var(--danger); }
    .s-Fair { background: var(--warning); }
    .s-Good { background: var(--info); }
    .s-Strong { background: var(--success); }
    .password-strength small { font-size: .75rem; color: var(--text-muted); }

    @media (max-width: 768px) { .auth-left { display: none; } .auth-right { width: 100%; padding: 24px; } }
  `]
})
export class RegisterComponent {
  form: FormGroup;
  loading = false;
  error = '';

  constructor(private fb: FormBuilder, private store: Store<any>) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });

    // Listen to store for errors and loading
    this.store.select(s => s.auth).subscribe(authState => {
      if (authState) {
        this.loading = authState.loading;
        this.error = authState.error;
      }
    });
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get('password')?.value === g.get('confirmPassword')?.value ? null : { mismatch: true };
  }

  get strengthPercent() {
    const p = this.form.get('password')?.value || '';
    let score = 0;
    if (p.length >= 8) score += 25;
    if (/[A-Z]/.test(p)) score += 25;
    if (/[0-9]/.test(p)) score += 25;
    if (/[^A-Za-z0-9]/.test(p)) score += 25;
    return score;
  }

  get strengthLabel() {
    const s = this.strengthPercent;
    if (s <= 25) return 'Weak';
    if (s <= 50) return 'Fair';
    if (s <= 75) return 'Good';
    return 'Strong';
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.store.dispatch(AuthActions.register({
      name: this.form.value.name,
      email: this.form.value.email,
      password: this.form.value.password
    }));
  }
}
