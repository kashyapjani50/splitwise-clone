import { createReducer, on } from '@ngrx/store';

export interface ExpenseState {
  expenses: any[];
  selectedExpense: any | null;
  loading: boolean;
  error: string | null;
}

const initialState: ExpenseState = { expenses: [], selectedExpense: null, loading: false, error: null };
export const expenseReducer = createReducer(initialState);
