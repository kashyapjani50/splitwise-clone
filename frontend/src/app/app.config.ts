import { ApplicationConfig } from '@angular/core';
import { provideRouter, withViewTransitions } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { reducers } from './store/index';
import { AuthEffects } from './store/auth/auth.effects';
import { GroupEffects } from './store/groups/group.effects';
import { ExpenseEffects } from './store/expenses/expense.effects';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withViewTransitions()),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideAnimations(),
    provideStore(reducers),
    provideEffects([AuthEffects, GroupEffects, ExpenseEffects]),
    provideStoreDevtools({ maxAge: 25, logOnly: false }),
  ],
};
