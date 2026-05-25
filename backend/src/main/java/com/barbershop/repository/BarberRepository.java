package com.barbershop.repository;

import com.barbershop.entity.Barber;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface BarberRepository extends JpaRepository<Barber, Long> {
    Optional<Barber> findByUserId(Long userId);
    List<Barber> findByActiveTrue();
    @Query("SELECT b FROM Barber b JOIN FETCH b.user WHERE b.active = true")
    List<Barber> findAllActiveWithUser();
}
