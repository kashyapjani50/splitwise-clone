import { ActionReducerMap } from '@ngrx/store';
import { authReducer, AuthState } from './auth/auth.reducer';
import { groupReducer, GroupState } from './groups/group.reducer';
import { expenseReducer, ExpenseState } from './expenses/expense.reducer';
import { uiReducer, UiState } from './ui/ui.reducer';

export interface AppState {
  auth: AuthState;
  groups: GroupState;
  expenses: ExpenseState;
  ui: UiState;
}

export const reducers: ActionReducerMap<AppState> = {
  auth: authReducer,
  groups: groupReducer,
  expenses: expenseReducer,
  ui: uiReducer,
};
