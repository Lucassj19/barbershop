package com.barbershop.service.impl;

import com.barbershop.dto.request.LoginRequest;
import com.barbershop.dto.request.RegisterRequest;
import com.barbershop.dto.response.AuthResponse;
import com.barbershop.dto.response.UserResponse;
import com.barbershop.entity.Barber;
import com.barbershop.entity.Client;
import com.barbershop.entity.User;
import com.barbershop.enums.Role;
import com.barbershop.exception.BusinessException;
import com.barbershop.repository.BarberRepository;
import com.barbershop.repository.ClientRepository;
import com.barbershop.repository.UserRepository;
import com.barbershop.security.JwtService;
import com.barbershop.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {
    private final UserRepository userRepository;
    private final BarberRepository barberRepository;
    private final ClientRepository clientRepository;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final PasswordEncoder passwordEncoder;

    @Override
    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        User user = userRepository.findByEmail(request.getEmail()).orElseThrow();
        String token = jwtService.generateToken(user);
        return AuthResponse.builder()
            .token(token).tokenType("Bearer")
            .user(mapToUserResponse(user)).build();
    }

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BusinessException("Email already registered: " + request.getEmail());
        }
        User user = User.builder()
            .name(request.getName()).email(request.getEmail())
            .password(passwordEncoder.encode(request.getPassword()))
            .phone(request.getPhone()).role(request.getRole()).build();
        user = userRepository.save(user);

        if (request.getRole() == Role.CLIENT) {
            clientRepository.save(Client.builder().user(user).build());
        } else if (request.getRole() == Role.BARBER) {
            barberRepository.save(Barber.builder().user(user).build());
        }

        String token = jwtService.generateToken(user);
        return AuthResponse.builder()
            .token(token).tokenType("Bearer")
            .user(mapToUserResponse(user)).build();
    }

    private UserResponse mapToUserResponse(User user) {
        return UserResponse.builder()
            .id(user.getId()).name(user.getName()).email(user.getEmail())
            .phone(user.getPhone()).avatarUrl(user.getAvatarUrl())
            .role(user.getRole()).active(user.isActive())
            .createdAt(user.getCreatedAt()).build();
    }
}
