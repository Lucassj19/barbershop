package com.barbershop.service;
import com.barbershop.dto.request.AppointmentRequest;
import com.barbershop.dto.response.AppointmentResponse;
import java.time.LocalDate;
import java.util.List;
public interface AppointmentService {
    List<AppointmentResponse> getAll();
    AppointmentResponse create(AppointmentRequest request, Long clientUserId);
    AppointmentResponse getById(Long id);
    List<AppointmentResponse> getByDate(LocalDate date);
    List<AppointmentResponse> getByBarber(Long barberId);
    List<AppointmentResponse> getByClient(Long clientUserId);
    AppointmentResponse confirm(Long id);
    AppointmentResponse complete(Long id);
    AppointmentResponse cancel(Long id, String reason);
    List<AppointmentResponse> getDateRange(LocalDate start, LocalDate end);
}
