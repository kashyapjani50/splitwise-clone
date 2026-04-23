import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import * as AuthActions from '../../../store/auth/auth.actions';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="auth-left">
        <div class="auth-brand">
          <div class="brand-icon">💰</div>
          <h1>SplitWise</h1>
          <p>Smart expense sharing for friends, roommates, and groups</p>
        </div>
        <div class="features-list">
          <div class="feature-item">
            <span class="icon">⚡</span>
            <div><strong>Instant Splits</strong><br><small>Equal, unequal, or percentage — your choice</small></div>
          </div>
          <div class="feature-item">
            <span class="icon">🤖</span>
            <div><strong>AI Powered</strong><br><small>Type "Pizza ₹800 for 4" and we do the rest</small></div>
          </div>
          <div class="feature-item">
            <span class="icon">💳</span>
            <div><strong>Pay Instantly</strong><br><small>Razorpay UPI, cards, and net banking</small></div>
          </div>
          <div class="feature-item">
            <span class="icon">📊</span>
            <div><strong>Smart Insights</strong><br><small>Charts, trends, and spending breakdown</small></div>
          </div>
        </div>
      </div>

      <div class="auth-right">
        <div class="auth-card animate-scale-in">
          <div class="auth-header">
            <h2>Welcome back!</h2>
            <p>Sign in to your account</p>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-form">
            <div class="form-group">
              <label class="form-label">Email Address</label>
              <input class="form-control" type="email" formControlName="email"
                     placeholder="you@example.com" id="login-email" />
              <small class="field-error" *ngIf="form.get('email')?.touched && form.get('email')?.invalid">
                Please enter a valid email
              </small>
            </div>

            <div class="form-group">
              <label class="form-label">Password</label>
              <div class="input-group">
                <input class="form-control" [type]="showPassword ? 'text' : 'password'"
                       formControlName="password" placeholder="••••••••" id="login-password" />
                <button type="button" class="eye-btn" (click)="showPassword = !showPassword">
                  {{ showPassword ? '🙈' : '👁️' }}
                </button>
              </div>
            </div>

            <div class="error-message" *ngIf="error">{{ error }}</div>

            <button type="submit" class="btn btn-primary w-full" id="login-submit" [disabled]="loading || form.invalid">
              <span class="spinner" *ngIf="loading" style="width:20px;height:20px;"></span>
              {{ loading ? 'Signing in...' : 'Sign In' }}
            </button>
          </form>

          <div class="demo-box">
            <p class="text-xs text-center opacity-60 mb-8">Demo credentials:</p>
            <div class="demo-creds">
              <code>alice&#64;example.com</code> / <code>password123</code>
            </div>
          </div>

          <div class="auth-footer">
            <p>New to SplitWise? <a routerLink="/auth/register" id="go-register">Create account</a></p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      min-height: 100vh;
      display: flex;
    }
    .auth-left {
      flex: 1;
      background: var(--gradient-primary);
      color: white;
      padding: 60px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      position: relative;
      overflow: hidden;
    }
    .auth-left::before {
      content: '';
      position: absolute;
      top: -20%;
      right: -10%;
      width: 400px;
      height: 400px;
      border-radius: 50%;
      background: rgba(255,255,255,0.07);
    }
    .auth-left::after {
      content: '';
      position: absolute;
      bottom: -15%;
      left: -5%;
      width: 300px;
      height: 300px;
      border-radius: 50%;
      background: rgba(255,255,255,0.05);
    }
    .auth-brand { margin-bottom: 48px; position: relative; z-index: 1; }
    .brand-icon { font-size: 3rem; margin-bottom: 12px; }
    .auth-brand h1 {
      font-family: var(--font-display);
      font-size: 2.5rem;
      font-weight: 800;
      color: white;
      margin-bottom: 8px;
    }
    .auth-brand p { color: rgba(255,255,255,0.85); font-size: 1.1rem; }
    .features-list { display: flex; flex-direction: column; gap: 20px; position: relative; z-index: 1; }
    .feature-item { display: flex; align-items: flex-start; gap: 16px; }
    .feature-item .icon { font-size: 1.5rem; flex-shrink: 0; }
    .feature-item strong { display: block; color: white; margin-bottom: 2px; }
    .feature-item small { color: rgba(255,255,255,0.75); font-size: 0.875rem; }

    .auth-right {
      width: 480px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--bg-primary);
      padding: 40px;
    }
    .auth-card { width: 100%;}
    .auth-header { margin-bottom: 32px; }
    .auth-header h2 { font-size: 1.75rem; color: var(--text-primary); margin-bottom: 6px; }
    .auth-header p { color: var(--text-secondary); }

    .auth-form .btn-primary { margin-top: 8px; padding: 14px; font-size: 1rem; }

    .input-group { position: relative; }
    .input-group .form-control { padding-right: 44px; }
    .eye-btn {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      cursor: pointer;
      font-size: 1rem;
    }
    .field-error { color: var(--danger); font-size: 0.78rem; margin-top: 4px; display: block; }
    .error-message {
      background: rgba(229,62,62,0.1);
      color: var(--danger);
      padding: 10px 14px;
      border-radius: var(--radius-sm);
      font-size: 0.875rem;
      margin-bottom: 12px;
    }
    .auth-footer { text-align: center; margin-top: 24px; color: var(--text-secondary); }
    .auth-footer a { color: var(--primary); font-weight: 600; }
    .demo-box { margin-top: 20px; background: var(--bg-primary); border-radius: var(--radius-sm); padding: 12px; }
    .demo-creds { text-align: center; font-size: 0.875rem; color: var(--text-secondary); }
    .demo-creds code { background: var(--border); padding: 2px 6px; border-radius: 4px; font-size: 0.8rem; }

    @media (max-width: 768px) {
      .auth-left { display: none; }
      .auth-right { width: 100%; padding: 24px; }
    }
  `]
})
export class LoginComponent {
  form: FormGroup;
  loading = false;
  showPassword = false;
  error = '';

  constructor(private fb: FormBuilder, private store: Store, private router: Router) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    this.store.dispatch(AuthActions.login(this.form.value));
    setTimeout(() => this.loading = false, 2000); // reset on failure
  }
}
