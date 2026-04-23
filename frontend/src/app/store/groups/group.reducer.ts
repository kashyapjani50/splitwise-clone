import { createReducer, on } from '@ngrx/store';
import * as GroupActions from './group.actions';

export interface GroupState {
  groups: any[];
  selectedGroupId: number | null;
  loading: boolean;
  error: string | null;
}

const initialState: GroupState = { groups: [], selectedGroupId: null, loading: false, error: null };

export const groupReducer = createReducer(
  initialState,
  on(GroupActions.loadGroups, state => ({ ...state, loading: true })),
  on(GroupActions.loadGroupsSuccess, (state, { groups }) => ({ ...state, groups, loading: false })),
  on(GroupActions.loadGroupsFailure, (state, { error }) => ({ ...state, error, loading: false })),
  on(GroupActions.selectGroup, (state, { groupId }) => ({ ...state, selectedGroupId: groupId })),
  on(GroupActions.createGroupSuccess, (state, { group }) => ({ ...state, groups: [...state.groups, group] })),
  on(GroupActions.deleteGroupSuccess, (state, { groupId }) => ({
    ...state, groups: state.groups.filter(g => g.id !== groupId)
  }))
);
