package com.barbershop.service.impl;

import com.barbershop.dto.response.*;
import com.barbershop.entity.*;
import com.barbershop.enums.AppointmentStatus;
import com.barbershop.repository.*;
import com.barbershop.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import java.util.stream.Collectors;

@Service @RequiredArgsConstructor
public class DashboardServiceImpl implements DashboardService {
    private final AppointmentRepository appointmentRepository;
    private final ClientRepository clientRepository;
    private final BarberRepository barberRepository;
    private final PaymentRepository paymentRepository;

    @Override
    public DashboardResponse getDashboard() {
        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(23, 59, 59);
        LocalDateTime startOfMonth = today.withDayOfMonth(1).atStartOfDay();

        List<Appointment> todayAppts = appointmentRepository.findByDateWithDetails(today);
        long pendingCount = appointmentRepository.countByStatus(AppointmentStatus.PENDING);
        long completedCount = appointmentRepository.countByStatus(AppointmentStatus.COMPLETED);
        BigDecimal revenueToday = paymentRepository.sumPaidBetween(startOfDay, endOfDay);
        BigDecimal revenueMonth = paymentRepository.sumPaidBetween(startOfMonth, endOfDay);

        Map<String, Long> byStatus = Arrays.stream(AppointmentStatus.values())
            .collect(Collectors.toMap(Enum::name, s -> appointmentRepository.countByStatus(s)));

        return DashboardResponse.builder()
            .totalAppointmentsToday((long) todayAppts.size())
            .totalAppointmentsMonth(completedCount + pendingCount)
            .revenueToday(revenueToday)
            .revenueMonth(revenueMonth)
            .totalClients(clientRepository.count())
            .totalBarbers(barberRepository.count())
            .pendingAppointments(pendingCount)
            .completedAppointments(completedCount)
            .appointmentsByStatus(byStatus)
            .todayAppointments(todayAppts.stream().map(this::mapAppt).toList())
            .build();
    }

    private AppointmentResponse mapAppt(Appointment a) {
        return AppointmentResponse.builder()
            .id(a.getId())
            .client(ClientResponse.builder().id(a.getClient().getId())
                .user(mapUser(a.getClient().getUser()))
                .totalVisits(a.getClient().getTotalVisits()).build())
            .barber(BarberResponse.builder().id(a.getBarber().getId())
                .user(mapUser(a.getBarber().getUser()))
                .specialty(a.getBarber().getSpecialty()).build())
            .service(ServiceResponse.builder().id(a.getService().getId())
                .name(a.getService().getName())
                .price(a.getService().getPrice())
                .durationMinutes(a.getService().getDurationMinutes()).build())
            .appointmentDate(a.getAppointmentDate())
            .startTime(a.getStartTime()).endTime(a.getEndTime())
            .status(a.getStatus()).notes(a.getNotes())
            .createdAt(a.getCreatedAt()).build();
    }

    private UserResponse mapUser(User u) {
        return UserResponse.builder().id(u.getId()).name(u.getName())
            .email(u.getEmail()).phone(u.getPhone()).role(u.getRole()).build();
    }
}
