import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  {
    path: 'auth',
    canActivate: [guestGuard],
    children: [
      {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
      },
      {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell/shell.component').then(m => m.ShellComponent),
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
        title: 'Dashboard — SplitWise'
      },
      {
        path: 'groups',
        loadComponent: () => import('./features/groups/group-list/group-list.component').then(m => m.GroupListComponent),
        title: 'My Groups — SplitWise'
      },
      {
        path: 'groups/:id',
        loadComponent: () => import('./features/groups/group-detail/group-detail.component').then(m => m.GroupDetailComponent),
        title: 'Group Detail — SplitWise'
      },
      {
        path: 'expenses/new',
        loadComponent: () => import('./features/expenses/expense-form/expense-form.component').then(m => m.ExpenseFormComponent),
        title: 'Add Expense — SplitWise'
      },
      {
        path: 'expenses/:id/edit',
        loadComponent: () => import('./features/expenses/expense-form/expense-form.component').then(m => m.ExpenseFormComponent),
        title: 'Edit Expense — SplitWise'
      },
      {
        path: 'settlements',
        loadComponent: () => import('./features/settlements/settlements.component').then(m => m.SettlementsComponent),
        title: 'Settlements — SplitWise'
      },
      {
        path: 'analytics',
        loadComponent: () => import('./features/analytics/analytics.component').then(m => m.AnalyticsComponent),
        title: 'Analytics — SplitWise'
      },
      {
        path: 'profile',
        loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent),
        title: 'Profile — SplitWise'
      },
    ]
  },
  { path: '**', redirectTo: '/dashboard' }
];
