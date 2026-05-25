package com.barbershop.dto.response;
import lombok.Builder; import lombok.Data; import java.math.BigDecimal; import java.time.LocalDateTime;
@Data @Builder public class ServiceResponse {
    private Long id; private String name; private String description;
    private BigDecimal price; private Integer durationMinutes;
    private String imageUrl; private boolean active; private LocalDateTime createdAt;
}
