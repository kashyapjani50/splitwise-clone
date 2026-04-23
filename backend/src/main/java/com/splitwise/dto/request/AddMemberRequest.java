package com.splitwise.dto.request;

import com.splitwise.entity.enums.GroupRole;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AddMemberRequest {
    @NotNull(message = "User ID is required")
    private Long userId;

    private GroupRole role = GroupRole.MEMBER;
}
