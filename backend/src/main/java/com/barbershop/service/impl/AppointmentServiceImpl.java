package com.barbershop.service.impl;

import com.barbershop.dto.request.AppointmentRequest;
import com.barbershop.dto.response.*;
import com.barbershop.entity.*;
import com.barbershop.enums.AppointmentStatus;
import com.barbershop.exception.*;
import com.barbershop.repository.*;
import com.barbershop.service.AppointmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service @RequiredArgsConstructor
public class AppointmentServiceImpl implements AppointmentService {
    private final AppointmentRepository appointmentRepository;
    private final ClientRepository clientRepository;
    private final BarberRepository barberRepository;
    private final ServiceRepository serviceRepository;
    private final UserRepository userRepository;

    @Override
    public List<AppointmentResponse> getAll() {
        return appointmentRepository.findAll().stream().map(this::mapToResponse).toList();
    }

    @Override @Transactional
    public AppointmentResponse create(AppointmentRequest req, Long clientUserId) {
        Client client = clientRepository.findByUserId(clientUserId)
            .orElseThrow(() -> new ResourceNotFoundException("Client not found"));
        Barber barber = barberRepository.findById(req.getBarberId())
            .orElseThrow(() -> new ResourceNotFoundException("Barber not found"));
        com.barbershop.entity.Service service = serviceRepository.findById(req.getServiceId())
            .orElseThrow(() -> new ResourceNotFoundException("Service not found"));

        LocalTime endTime = req.getStartTime().plusMinutes(service.getDurationMinutes());

        List<Appointment> conflicts = appointmentRepository.findConflictingAppointments(
            req.getBarberId(), req.getAppointmentDate(), req.getStartTime(), endTime);
        if (!conflicts.isEmpty()) throw new BusinessException("Time slot already booked for this barber");
        if (req.getAppointmentDate().isBefore(LocalDate.now()))
            throw new BusinessException("Cannot book appointments in the past");

        Appointment appointment = Appointment.builder()
            .client(client).barber(barber).service(service)
            .appointmentDate(req.getAppointmentDate())
            .startTime(req.getStartTime()).endTime(endTime)
            .notes(req.getNotes()).status(AppointmentStatus.PENDING).build();

        return mapToResponse(appointmentRepository.save(appointment));
    }

    @Override
    public AppointmentResponse getById(Long id) {
        return mapToResponse(appointmentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Appointment not found: " + id)));
    }

    @Override
    public List<AppointmentResponse> getByDate(LocalDate date) {
        return appointmentRepository.findByDateWithDetails(date).stream().map(this::mapToResponse).toList();
    }

    @Override
    public List<AppointmentResponse> getByBarber(Long barberId) {
        return appointmentRepository.findByBarberId(barberId).stream().map(this::mapToResponse).toList();
    }

    @Override
    public List<AppointmentResponse> getByClient(Long clientUserId) {
        Client client = clientRepository.findByUserId(clientUserId)
            .orElseThrow(() -> new ResourceNotFoundException("Client not found"));
        return appointmentRepository.findByClientId(client.getId()).stream().map(this::mapToResponse).toList();
    }

    @Override @Transactional
    public AppointmentResponse confirm(Long id) {
        Appointment a = getAppointment(id);
        a.setStatus(AppointmentStatus.CONFIRMED);
        return mapToResponse(appointmentRepository.save(a));
    }

    @Override @Transactional
    public AppointmentResponse complete(Long id) {
        Appointment a = getAppointment(id);
        a.setStatus(AppointmentStatus.COMPLETED);
        Client client = a.getClient();
        client.setTotalVisits(client.getTotalVisits() + 1);
        return mapToResponse(appointmentRepository.save(a));
    }

    @Override @Transactional
    public AppointmentResponse cancel(Long id, String reason) {
        Appointment a = getAppointment(id);
        if (a.getStatus() == AppointmentStatus.COMPLETED)
            throw new BusinessException("Cannot cancel a completed appointment");
        a.setStatus(AppointmentStatus.CANCELLED);
        a.setCancellationReason(reason);
        return mapToResponse(appointmentRepository.save(a));
    }

    @Override
    public List<AppointmentResponse> getDateRange(LocalDate start, LocalDate end) {
        return appointmentRepository.findByDateRange(start, end).stream().map(this::mapToResponse).toList();
    }

    private Appointment getAppointment(Long id) {
        return appointmentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Appointment not found: " + id));
    }

    private AppointmentResponse mapToResponse(Appointment a) {
        return AppointmentResponse.builder()
            .id(a.getId())
            .client(mapClient(a.getClient()))
            .barber(mapBarber(a.getBarber()))
            .service(mapService(a.getService()))
            .appointmentDate(a.getAppointmentDate())
            .startTime(a.getStartTime()).endTime(a.getEndTime())
            .status(a.getStatus()).notes(a.getNotes())
            .cancellationReason(a.getCancellationReason())
            .createdAt(a.getCreatedAt()).build();
    }

    private ClientResponse mapClient(Client c) {
        return ClientResponse.builder().id(c.getId())
            .user(mapUser(c.getUser())).birthDate(c.getBirthDate())
            .notes(c.getNotes()).totalVisits(c.getTotalVisits())
            .createdAt(c.getCreatedAt()).build();
    }

    private BarberResponse mapBarber(Barber b) {
        return BarberResponse.builder().id(b.getId())
            .user(mapUser(b.getUser())).specialty(b.getSpecialty())
            .bio(b.getBio()).commissionPercentage(b.getCommissionPercentage())
            .rating(b.getRating()).totalReviews(b.getTotalReviews())
            .active(b.isActive()).createdAt(b.getCreatedAt()).build();
    }

    private ServiceResponse mapService(com.barbershop.entity.Service s) {
        return ServiceResponse.builder().id(s.getId()).name(s.getName())
            .description(s.getDescription()).price(s.getPrice())
            .durationMinutes(s.getDurationMinutes()).imageUrl(s.getImageUrl())
            .active(s.isActive()).createdAt(s.getCreatedAt()).build();
    }

    private UserResponse mapUser(User u) {
        return UserResponse.builder().id(u.getId()).name(u.getName())
            .email(u.getEmail()).phone(u.getPhone()).avatarUrl(u.getAvatarUrl())
            .role(u.getRole()).active(u.isActive()).createdAt(u.getCreatedAt()).build();
    }
}
