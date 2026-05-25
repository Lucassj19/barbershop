package com.barbershop.controller;

import com.barbershop.dto.request.PaymentRequest;
import com.barbershop.dto.response.PaymentResponse;
import com.barbershop.entity.Appointment;
import com.barbershop.entity.Payment;
import com.barbershop.enums.PaymentStatus;
import com.barbershop.exception.ResourceNotFoundException;
import com.barbershop.repository.AppointmentRepository;
import com.barbershop.repository.PaymentRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@SecurityRequirement(name = "Bearer Authentication")
@Tag(name = "Payments")
public class PaymentController {
    private final PaymentRepository paymentRepository;
    private final AppointmentRepository appointmentRepository;

    @GetMapping
    public ResponseEntity<List<PaymentResponse>> getAll() {
        return ResponseEntity.ok(paymentRepository.findAll().stream().map(this::map).toList());
    }

    @PostMapping
    public ResponseEntity<PaymentResponse> create(@Valid @RequestBody PaymentRequest req) {
        Appointment appointment = appointmentRepository.findById(req.getAppointmentId())
            .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
        Payment payment = Payment.builder()
            .appointment(appointment)
            .amount(appointment.getService().getPrice())
            .paymentMethod(req.getPaymentMethod())
            .status(PaymentStatus.PAID)
            .paidAt(LocalDateTime.now())
            .build();
        return ResponseEntity.ok(map(paymentRepository.save(payment)));
    }

    private PaymentResponse map(Payment p) {
        return PaymentResponse.builder().id(p.getId())
            .appointmentId(p.getAppointment().getId())
            .amount(p.getAmount()).paymentMethod(p.getPaymentMethod())
            .status(p.getStatus()).paidAt(p.getPaidAt())
            .createdAt(p.getCreatedAt()).build();
    }
}
