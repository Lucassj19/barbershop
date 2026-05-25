package com.barbershop.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class BarberResponse {
    private Long id;
    private UserResponse user;
    private String specialty;
    private String bio;
    private BigDecimal commissionPercentage;
    private Double rating;
    private Integer totalReviews;
    private boolean active;
    private LocalDateTime createdAt;

    // Flat fields for frontend convenience
    public String getName() { return user != null ? user.getName() : null; }
    public String getEmail() { return user != null ? user.getEmail() : null; }
    public String getPhone() { return user != null ? user.getPhone() : null; }
    public BigDecimal getCommissionRate() { return commissionPercentage; }
    public Long getTotalAppointments() { return totalReviews != null ? totalReviews.longValue() : 0L; }
}
