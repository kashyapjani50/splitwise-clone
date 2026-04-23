package com.splitwise.dto.response;

import com.splitwise.entity.enums.GroupRole;
import lombok.*;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class GroupMemberResponse {
    private Long id;
    private UserResponse user;
    private GroupRole role;
    private LocalDateTime joinedAt;
}
