package com.barbershop.controller;

import com.barbershop.dto.request.AppointmentRequest;
import com.barbershop.dto.response.AppointmentResponse;
import com.barbershop.entity.User;
import com.barbershop.service.AppointmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
@SecurityRequirement(name = "Bearer Authentication")
@Tag(name = "Appointments")
public class AppointmentController {
    private final AppointmentService appointmentService;

    // GET /appointments — lista todos (admin/barber) ou os do cliente logado
    @GetMapping
    public ResponseEntity<List<AppointmentResponse>> getAll(@AuthenticationPrincipal User currentUser) {
        String role = currentUser.getRole().name();
        if (role.equals("CLIENT")) {
            return ResponseEntity.ok(appointmentService.getByClient(currentUser.getId()));
        }
        return ResponseEntity.ok(appointmentService.getAll());
    }

    @PostMapping
    @Operation(summary = "Create appointment")
    public ResponseEntity<AppointmentResponse> create(@Valid @RequestBody AppointmentRequest request,
                                                      @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(appointmentService.create(request, currentUser.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AppointmentResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.getById(id));
    }

    @GetMapping("/date/{date}")
    public ResponseEntity<List<AppointmentResponse>> getByDate(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(appointmentService.getByDate(date));
    }

    @GetMapping("/my")
    public ResponseEntity<List<AppointmentResponse>> getMy(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(appointmentService.getByClient(currentUser.getId()));
    }

    @GetMapping("/barber/{barberId}")
    public ResponseEntity<List<AppointmentResponse>> getByBarber(@PathVariable Long barberId) {
        return ResponseEntity.ok(appointmentService.getByBarber(barberId));
    }

    @GetMapping("/range")
    public ResponseEntity<List<AppointmentResponse>> getRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return ResponseEntity.ok(appointmentService.getDateRange(start, end));
    }

    // PATCH /{id}/status?status=CONFIRMED — endpoint unificado usado pelo frontend
    @PatchMapping("/{id}/status")
    public ResponseEntity<AppointmentResponse> updateStatus(@PathVariable Long id,
                                                             @RequestParam String status) {
        return switch (status.toUpperCase()) {
            case "CONFIRMED"   -> ResponseEntity.ok(appointmentService.confirm(id));
            case "COMPLETED"   -> ResponseEntity.ok(appointmentService.complete(id));
            case "CANCELLED"   -> ResponseEntity.ok(appointmentService.cancel(id, null));
            case "IN_PROGRESS" -> ResponseEntity.ok(appointmentService.confirm(id));
            default -> ResponseEntity.badRequest().build();
        };
    }

    @PatchMapping("/{id}/confirm")
    public ResponseEntity<AppointmentResponse> confirm(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.confirm(id));
    }

    @PatchMapping("/{id}/complete")
    public ResponseEntity<AppointmentResponse> complete(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.complete(id));
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<AppointmentResponse> cancel(@PathVariable Long id,
                                                      @RequestBody(required = false) Map<String, String> body) {
        String reason = body != null ? body.get("reason") : null;
        return ResponseEntity.ok(appointmentService.cancel(id, reason));
    }
}
