package com.barbershop.controller;

import com.barbershop.dto.request.BarberRequest;
import com.barbershop.dto.response.BarberResponse;
import com.barbershop.dto.response.UserResponse;
import com.barbershop.entity.Barber;
import com.barbershop.entity.User;
import com.barbershop.enums.Role;
import com.barbershop.exception.ResourceNotFoundException;
import com.barbershop.repository.BarberRepository;
import com.barbershop.repository.UserRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/barbers")
@RequiredArgsConstructor
@SecurityRequirement(name = "Bearer Authentication")
@Tag(name = "Barbers")
public class BarberController {
    private final BarberRepository barberRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @GetMapping
    public ResponseEntity<List<BarberResponse>> getAll() {
        return ResponseEntity.ok(barberRepository.findAll().stream().map(this::map).toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<BarberResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(map(barberRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Barber not found"))));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BarberResponse> create(@Valid @RequestBody BarberRequest req) {
        // If userId provided, link to existing user; otherwise create a new user
        User user;
        if (req.getUserId() != null) {
            user = userRepository.findById(req.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        } else {
            // Create a new user for this barber from the request fields
            user = User.builder()
                .name(req.getName() != null ? req.getName() : "Barbeiro")
                .email(req.getEmail() != null ? req.getEmail() : req.getName().toLowerCase().replace(" ", "") + "@barbershop.com")
                .password(passwordEncoder.encode("barber123"))
                .phone(req.getPhone())
                .role(Role.BARBER)
                .active(true)
                .build();
            user = userRepository.save(user);
        }
        Barber b = Barber.builder()
            .user(user)
            .specialty(req.getSpecialty())
            .bio(req.getBio())
            .commissionPercentage(req.getCommissionPercentage())
            .build();
        return ResponseEntity.ok(map(barberRepository.save(b)));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BarberResponse> update(@PathVariable Long id, @RequestBody BarberRequest req) {
        Barber b = barberRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Barber not found"));
        if (req.getSpecialty() != null) b.setSpecialty(req.getSpecialty());
        if (req.getBio() != null) b.setBio(req.getBio());
        if (req.getCommissionPercentage() != null) b.setCommissionPercentage(req.getCommissionPercentage());
        // Update user info too
        User u = b.getUser();
        if (req.getName() != null) u.setName(req.getName());
        if (req.getPhone() != null) u.setPhone(req.getPhone());
        userRepository.save(u);
        return ResponseEntity.ok(map(barberRepository.save(b)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        Barber b = barberRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Barber not found"));
        barberRepository.delete(b);
        return ResponseEntity.noContent().build();
    }

    private BarberResponse map(Barber b) {
        return BarberResponse.builder().id(b.getId())
            .user(UserResponse.builder()
                .id(b.getUser().getId())
                .name(b.getUser().getName())
                .email(b.getUser().getEmail())
                .phone(b.getUser().getPhone())
                .role(b.getUser().getRole())
                .active(b.getUser().isActive())
                .build())
            .specialty(b.getSpecialty())
            .bio(b.getBio())
            .commissionPercentage(b.getCommissionPercentage())
            .rating(b.getRating())
            .totalReviews(b.getTotalReviews())
            .active(b.isActive())
            .createdAt(b.getCreatedAt())
            .build();
    }
}
