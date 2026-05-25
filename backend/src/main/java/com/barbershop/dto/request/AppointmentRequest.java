package com.barbershop.dto.request;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class AppointmentRequest {
    @NotNull
    private Long barberId;

    @NotNull
    private Long serviceId;

    @NotNull
    @JsonAlias("date")  // frontend sends "date", backend field is "appointmentDate"
    private LocalDate appointmentDate;

    @NotNull
    private LocalTime startTime;

    private String notes;
}
