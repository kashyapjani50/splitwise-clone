package com.splitwise.dto.request;

import com.splitwise.entity.enums.GroupType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class CreateGroupRequest {
    @NotBlank(message = "Group name is required")
    @Size(min = 2, max = 100, message = "Group name must be 2-100 characters")
    private String name;

    private String description;

    private GroupType type = GroupType.OTHER;

    private List<Long> memberIds;
}
