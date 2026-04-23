import { createAction, props } from '@ngrx/store';

export const loadGroups = createAction('[Groups] Load');
export const loadGroupsSuccess = createAction('[Groups] Load Success', props<{ groups: any[] }>());
export const loadGroupsFailure = createAction('[Groups] Load Failure', props<{ error: string }>());
export const selectGroup = createAction('[Groups] Select', props<{ groupId: number }>());
export const createGroup = createAction('[Groups] Create', props<{ data: any }>());
export const createGroupSuccess = createAction('[Groups] Create Success', props<{ group: any }>());
export const deleteGroup = createAction('[Groups] Delete', props<{ groupId: number }>());
export const deleteGroupSuccess = createAction('[Groups] Delete Success', props<{ groupId: number }>());
