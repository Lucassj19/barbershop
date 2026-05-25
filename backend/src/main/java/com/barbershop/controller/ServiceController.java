package com.barbershop.controller;

import com.barbershop.dto.request.ServiceRequest;
import com.barbershop.dto.response.ServiceResponse;
import com.barbershop.entity.Service;
import com.barbershop.exception.ResourceNotFoundException;
import com.barbershop.repository.ServiceRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/services")
@RequiredArgsConstructor
@SecurityRequirement(name = "Bearer Authentication")
@Tag(name = "Services")
public class ServiceController {
    private final ServiceRepository serviceRepository;

    @GetMapping
    public ResponseEntity<List<ServiceResponse>> getAll() {
        // Return all services (active + inactive) for management
        return ResponseEntity.ok(serviceRepository.findAll().stream().map(this::map).toList());
    }

    @GetMapping("/active")
    public ResponseEntity<List<ServiceResponse>> getActive() {
        return ResponseEntity.ok(serviceRepository.findByActiveTrue().stream().map(this::map).toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ServiceResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(map(serviceRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Service not found"))));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'BARBER')")
    public ResponseEntity<ServiceResponse> create(@Valid @RequestBody ServiceRequest req) {
        Service s = Service.builder()
            .name(req.getName())
            .description(req.getDescription())
            .price(req.getPrice())
            .durationMinutes(req.getDurationMinutes() != null ? req.getDurationMinutes() : 30)
            .imageUrl(req.getImageUrl())
            .active(true)
            .build();
        return ResponseEntity.ok(map(serviceRepository.save(s)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'BARBER')")
    public ResponseEntity<ServiceResponse> update(@PathVariable Long id, @Valid @RequestBody ServiceRequest req) {
        Service s = serviceRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Service not found"));
        if (req.getName() != null) s.setName(req.getName());
        if (req.getDescription() != null) s.setDescription(req.getDescription());
        if (req.getPrice() != null) s.setPrice(req.getPrice());
        if (req.getDurationMinutes() != null) s.setDurationMinutes(req.getDurationMinutes());
        if (req.getImageUrl() != null) s.setImageUrl(req.getImageUrl());
        if (req.getActive() != null) s.setActive(req.getActive());
        return ResponseEntity.ok(map(serviceRepository.save(s)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'BARBER')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        Service s = serviceRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Service not found"));
        serviceRepository.delete(s);
        return ResponseEntity.noContent().build();
    }

    private ServiceResponse map(Service s) {
        return ServiceResponse.builder()
            .id(s.getId()).name(s.getName())
            .description(s.getDescription()).price(s.getPrice())
            .durationMinutes(s.getDurationMinutes()).imageUrl(s.getImageUrl())
            .active(s.isActive()).createdAt(s.getCreatedAt()).build();
    }
}
