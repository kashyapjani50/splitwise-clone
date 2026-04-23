package com.splitwise.service;

import com.splitwise.dto.request.AddMemberRequest;
import com.splitwise.dto.request.CreateGroupRequest;
import com.splitwise.dto.response.*;
import com.splitwise.entity.Group;
import com.splitwise.entity.GroupMember;
import com.splitwise.entity.User;
import com.splitwise.entity.enums.GroupRole;
import com.splitwise.exception.BadRequestException;
import com.splitwise.exception.ResourceNotFoundException;
import com.splitwise.exception.UnauthorizedException;
import com.splitwise.repository.GroupMemberRepository;
import com.splitwise.repository.GroupRepository;
import com.splitwise.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class GroupService {

    private final GroupRepository groupRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final UserRepository userRepository;
    private final UserService userService;
    private final NotificationService notificationService;

    @Transactional
    public GroupResponse createGroup(CreateGroupRequest request) {
        User currentUser = userService.getCurrentUser();

        Group group = Group.builder()
                .name(request.getName())
                .description(request.getDescription())
                .type(request.getType())
                .createdBy(currentUser)
                .build();
        group = groupRepository.save(group);

        // Creator is always ADMIN
        groupMemberRepository.save(GroupMember.builder()
                .group(group).user(currentUser).role(GroupRole.ADMIN).build());

        // Add initial members
        if (request.getMemberIds() != null) {
            for (Long memberId : request.getMemberIds()) {
                if (!memberId.equals(currentUser.getId())) {
                    User member = userRepository.findById(memberId)
                            .orElseThrow(() -> new ResourceNotFoundException("User", memberId));
                    groupMemberRepository.save(GroupMember.builder()
                            .group(group).user(member).role(GroupRole.MEMBER).build());
                    notificationService.notifyGroupAdded(member, group, currentUser);
                }
            }
        }
        return mapToResponse(group);
    }

    public List<GroupResponse> getUserGroups() {
        User currentUser = userService.getCurrentUser();
        return groupRepository.findByMemberId(currentUser.getId()).stream()
                .map(this::mapToResponse).toList();
    }

    public GroupResponse getGroupById(Long groupId) {
        validateMembership(groupId);
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group", groupId));
        return mapToResponse(group);
    }

    @Transactional
    public GroupResponse addMember(Long groupId, AddMemberRequest request) {
        validateAdminAccess(groupId);
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResourceNotFoundException("Group", groupId));
        User newMember = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User", request.getUserId()));

        if (groupMemberRepository.existsByGroupIdAndUserId(groupId, request.getUserId())) {
            throw new BadRequestException("User is already a member of this group");
        }

        groupMemberRepository.save(GroupMember.builder()
                .group(group).user(newMember)
                .role(request.getRole() != null ? request.getRole() : GroupRole.MEMBER).build());

        notificationService.notifyGroupAdded(newMember, group, userService.getCurrentUser());
        return mapToResponse(groupRepository.findById(groupId).get());
    }

    @Transactional
    public void removeMember(Long groupId, Long userId) {
        validateAdminAccess(groupId);
        groupMemberRepository.deleteByGroupIdAndUserId(groupId, userId);
    }

    @Transactional
    public void deleteGroup(Long groupId) {
        validateAdminAccess(groupId);
        groupRepository.deleteById(groupId);
    }

    public void validateMembership(Long groupId) {
        User currentUser = userService.getCurrentUser();
        if (!groupMemberRepository.existsByGroupIdAndUserId(groupId, currentUser.getId())) {
            throw new UnauthorizedException("You are not a member of this group");
        }
    }

    public void validateAdminAccess(Long groupId) {
        User currentUser = userService.getCurrentUser();
        GroupMember member = groupMemberRepository.findByGroupIdAndUserId(groupId, currentUser.getId())
                .orElseThrow(() -> new UnauthorizedException("You are not a member of this group"));
        if (!GroupRole.ADMIN.equals(member.getRole())) {
            throw new UnauthorizedException("Admin access required for this operation");
        }
    }

    private GroupResponse mapToResponse(Group group) {
        List<GroupMember> members = groupMemberRepository.findByGroupId(group.getId());
        List<GroupMemberResponse> memberResponses = members.stream()
                .map(m -> GroupMemberResponse.builder()
                        .id(m.getId())
                        .user(userService.mapToResponse(m.getUser()))
                        .role(m.getRole())
                        .joinedAt(m.getJoinedAt())
                        .build())
                .toList();

        return GroupResponse.builder()
                .id(group.getId()).name(group.getName()).description(group.getDescription())
                .type(group.getType()).avatarUrl(group.getAvatarUrl())
                .createdBy(userService.mapToResponse(group.getCreatedBy()))
                .members(memberResponses).memberCount(memberResponses.size())
                .createdAt(group.getCreatedAt()).build();
    }
}
