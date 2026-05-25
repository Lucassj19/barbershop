package com.barbershop.config;

import com.barbershop.entity.*;
import com.barbershop.enums.Role;
import com.barbershop.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataLoader implements ApplicationRunner {
    private final UserRepository userRepository;
    private final BarberRepository barberRepository;
    private final ClientRepository clientRepository;
    private final ServiceRepository serviceRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (userRepository.count() > 0) {
            log.info("Database already seeded, skipping...");
            return;
        }

        log.info("Seeding database...");

        // Admin
        User admin = userRepository.save(User.builder()
            .name("Admin BarberPro").email("admin@barbershop.com")
            .password(passwordEncoder.encode("admin123")).role(Role.ADMIN).build());

        // Barbers
        User barberUser1 = userRepository.save(User.builder()
            .name("João Silva").email("barbeiro@barbershop.com")
            .password(passwordEncoder.encode("barber123")).phone("(11) 99999-0001").role(Role.BARBER).build());
        User barberUser2 = userRepository.save(User.builder()
            .name("Carlos Mendes").email("carlos@barbershop.com")
            .password(passwordEncoder.encode("barber123")).phone("(11) 99999-0002").role(Role.BARBER).build());

        barberRepository.save(Barber.builder().user(barberUser1)
            .specialty("Cortes Clássicos e Modernos").bio("10 anos de experiência em cortes masculinos")
            .commissionPercentage(BigDecimal.valueOf(40)).rating(4.9).totalReviews(127).build());
        barberRepository.save(Barber.builder().user(barberUser2)
            .specialty("Barba e Bigode").bio("Especialista em modelagem de barba")
            .commissionPercentage(BigDecimal.valueOf(35)).rating(4.8).totalReviews(89).build());

        // Clients
        User clientUser = userRepository.save(User.builder()
            .name("Pedro Costa").email("cliente@barbershop.com")
            .password(passwordEncoder.encode("client123")).phone("(11) 99999-1111").role(Role.CLIENT).build());
        clientRepository.save(Client.builder().user(clientUser).totalVisits(5).build());

        // Services
        serviceRepository.save(Service.builder().name("Corte Simples").description("Corte masculino tradicional").price(BigDecimal.valueOf(35)).durationMinutes(30).build());
        serviceRepository.save(Service.builder().name("Corte Degradê").description("Fade moderno com máquina e tesoura").price(BigDecimal.valueOf(50)).durationMinutes(45).build());
        serviceRepository.save(Service.builder().name("Barba Completa").description("Aparar, modelar e finalizar a barba").price(BigDecimal.valueOf(40)).durationMinutes(30).build());
        serviceRepository.save(Service.builder().name("Corte + Barba").description("Corte e barba completos").price(BigDecimal.valueOf(80)).durationMinutes(60).build());
        serviceRepository.save(Service.builder().name("Hidratação Capilar").description("Tratamento profundo para os cabelos").price(BigDecimal.valueOf(45)).durationMinutes(40).build());
        serviceRepository.save(Service.builder().name("Luzes / Coloração").description("Mechas e coloração profissional").price(BigDecimal.valueOf(120)).durationMinutes(90).build());

        log.info("Database seeded successfully!");
        log.info("Admin: admin@barbershop.com / admin123");
        log.info("Barber: barbeiro@barbershop.com / barber123");
        log.info("Client: cliente@barbershop.com / client123");
    }
}
