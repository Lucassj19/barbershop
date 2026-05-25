package com.barbershop.dto.response;

import com.barbershop.enums.AppointmentStatus;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Data @Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class AppointmentResponse {
    private Long id;
    private ClientResponse client;
    private BarberResponse barber;
    private ServiceResponse service;
    private LocalDate appointmentDate;
    private LocalTime startTime;
    private LocalTime endTime;
    private AppointmentStatus status;
    private String notes;
    private String cancellationReason;
    private LocalDateTime createdAt;

    // Flat convenience fields for frontend
    public String getClientName() {
        return client != null && client.getUser() != null ? client.getUser().getName() : null;
    }
    public String getBarberName() {
        return barber != null && barber.getUser() != null ? barber.getUser().getName() : null;
    }
    public String getServiceName() {
        return service != null ? service.getName() : null;
    }
    public BigDecimal getPrice() {
        return service != null ? service.getPrice() : null;
    }
    public String getDate() {
        return appointmentDate != null ? appointmentDate.toString() : null;
    }
}
