package com.splitwise.dto.response;

import com.splitwise.entity.enums.GroupType;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class GroupResponse {
    private Long id;
    private String name;
    private String description;
    private GroupType type;
    private String avatarUrl;
    private UserResponse createdBy;
    private List<GroupMemberResponse> members;
    private Integer memberCount;
    private Integer expenseCount;
    private LocalDateTime createdAt;
}
