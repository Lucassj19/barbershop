package com.barbershop.controller;

import com.barbershop.dto.response.ClientResponse;
import com.barbershop.dto.response.UserResponse;
import com.barbershop.entity.Client;
import com.barbershop.repository.ClientRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/clients")
@RequiredArgsConstructor
@SecurityRequirement(name = "Bearer Authentication")
@Tag(name = "Clients")
public class ClientController {
    private final ClientRepository clientRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'BARBER')")
    public ResponseEntity<List<ClientResponse>> getAll() {
        return ResponseEntity.ok(clientRepository.findAll().stream().map(this::map).toList());
    }

    private ClientResponse map(Client c) {
        return ClientResponse.builder().id(c.getId())
            .user(UserResponse.builder().id(c.getUser().getId()).name(c.getUser().getName())
                .email(c.getUser().getEmail()).phone(c.getUser().getPhone())
                .role(c.getUser().getRole()).build())
            .birthDate(c.getBirthDate()).notes(c.getNotes())
            .totalVisits(c.getTotalVisits()).createdAt(c.getCreatedAt()).build();
    }
}
