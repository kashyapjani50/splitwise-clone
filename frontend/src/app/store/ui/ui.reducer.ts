import { createReducer, on } from '@ngrx/store';
import { createAction, props } from '@ngrx/store';

export const toggleDarkMode = createAction('[UI] Toggle Dark Mode');
export const setOffline = createAction('[UI] Set Offline', props<{ offline: boolean }>());

export interface UiState { darkMode: boolean; offline: boolean; }
const initialState: UiState = { darkMode: false, offline: false };

export const uiReducer = createReducer(
  initialState,
  on(toggleDarkMode, state => ({ ...state, darkMode: !state.darkMode })),
  on(setOffline, (state, { offline }) => ({ ...state, offline }))
);
