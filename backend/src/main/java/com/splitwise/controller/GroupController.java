package com.splitwise.controller;

import com.splitwise.dto.request.AddMemberRequest;
import com.splitwise.dto.request.CreateGroupRequest;
import com.splitwise.dto.response.ApiResponse;
import com.splitwise.dto.response.GroupResponse;
import com.splitwise.service.GroupService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/groups")
@RequiredArgsConstructor
@Tag(name = "Groups", description = "Group management APIs")
@SecurityRequirement(name = "bearerAuth")
public class GroupController {

    private final GroupService groupService;

    @PostMapping
    @Operation(summary = "Create a new group")
    public ResponseEntity<ApiResponse<GroupResponse>> create(@Valid @RequestBody CreateGroupRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Group created", groupService.createGroup(req)));
    }

    @GetMapping
    @Operation(summary = "Get all groups for current user")
    public ResponseEntity<ApiResponse<List<GroupResponse>>> getMyGroups() {
        return ResponseEntity.ok(ApiResponse.success(groupService.getUserGroups()));
    }

    @GetMapping("/{groupId}")
    @Operation(summary = "Get group by ID")
    public ResponseEntity<ApiResponse<GroupResponse>> getGroup(@PathVariable Long groupId) {
        return ResponseEntity.ok(ApiResponse.success(groupService.getGroupById(groupId)));
    }

    @PostMapping("/{groupId}/members")
    @Operation(summary = "Add a member to the group (admin only)")
    public ResponseEntity<ApiResponse<GroupResponse>> addMember(
            @PathVariable Long groupId, @Valid @RequestBody AddMemberRequest req) {
        return ResponseEntity.ok(ApiResponse.success("Member added", groupService.addMember(groupId, req)));
    }

    @DeleteMapping("/{groupId}/members/{userId}")
    @Operation(summary = "Remove a member from the group (admin only)")
    public ResponseEntity<ApiResponse<Void>> removeMember(
            @PathVariable Long groupId, @PathVariable Long userId) {
        groupService.removeMember(groupId, userId);
        return ResponseEntity.ok(ApiResponse.success("Member removed", null));
    }

    @DeleteMapping("/{groupId}")
    @Operation(summary = "Delete a group (admin only)")
    public ResponseEntity<ApiResponse<Void>> deleteGroup(@PathVariable Long groupId) {
        groupService.deleteGroup(groupId);
        return ResponseEntity.ok(ApiResponse.success("Group deleted", null));
    }
}
