package com.barbershop.dto.response;
import com.barbershop.enums.Role; import lombok.Builder; import lombok.Data;
import java.time.LocalDateTime;
@Data @Builder public class UserResponse {
    private Long id; private String name; private String email;
    private String phone; private String avatarUrl; private Role role;
    private boolean active; private LocalDateTime createdAt;
}
