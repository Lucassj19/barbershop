package com.barbershop.dto.request;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class BarberRequest {
    private Long userId;       // optional — link to existing user
    private String name;       // used when creating a new user
    private String email;
    private String phone;
    private String specialty;
    private String bio;
    private BigDecimal commissionPercentage;
}
