import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import * as GroupActions from './group.actions';
import { GroupService } from '../../core/services/group.service';

@Injectable()
export class GroupEffects {
  loadGroups$ = createEffect(() => this.actions$.pipe(
    ofType(GroupActions.loadGroups),
    switchMap(() => this.groupService.getMyGroups().pipe(
      map(res => GroupActions.loadGroupsSuccess({ groups: res.data || [] })),
      catchError(err => of(GroupActions.loadGroupsFailure({ error: err.message })))
    ))
  ));

  createGroup$ = createEffect(() => this.actions$.pipe(
    ofType(GroupActions.createGroup),
    switchMap(({ data }) => this.groupService.createGroup(data).pipe(
      map(res => GroupActions.createGroupSuccess({ group: res.data })),
      catchError(() => of(GroupActions.loadGroupsFailure({ error: 'Create failed' })))
    ))
  ));

  deleteGroup$ = createEffect(() => this.actions$.pipe(
    ofType(GroupActions.deleteGroup),
    switchMap(({ groupId }) => this.groupService.deleteGroup(groupId).pipe(
      map(() => GroupActions.deleteGroupSuccess({ groupId })),
      catchError(() => of(GroupActions.loadGroupsFailure({ error: 'Delete failed' })))
    ))
  ));

  constructor(private actions$: Actions, private groupService: GroupService) {}
}
