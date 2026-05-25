package com.barbershop.repository;

import com.barbershop.entity.Appointment;
import com.barbershop.enums.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByBarberId(Long barberId);
    List<Appointment> findByClientId(Long clientId);
    List<Appointment> findByAppointmentDate(LocalDate date);
    List<Appointment> findByBarberIdAndAppointmentDate(Long barberId, LocalDate date);

    @Query("SELECT a FROM Appointment a WHERE a.barber.id = :barberId AND a.appointmentDate = :date " +
           "AND a.status NOT IN ('CANCELLED') " +
           "AND ((a.startTime < :endTime AND a.endTime > :startTime))")
    List<Appointment> findConflictingAppointments(@Param("barberId") Long barberId,
                                                   @Param("date") LocalDate date,
                                                   @Param("startTime") LocalTime startTime,
                                                   @Param("endTime") LocalTime endTime);

    @Query("SELECT a FROM Appointment a JOIN FETCH a.client c JOIN FETCH c.user " +
           "JOIN FETCH a.barber b JOIN FETCH b.user JOIN FETCH a.service " +
           "WHERE a.appointmentDate BETWEEN :startDate AND :endDate ORDER BY a.appointmentDate, a.startTime")
    List<Appointment> findByDateRange(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT COUNT(a) FROM Appointment a WHERE a.status = :status")
    Long countByStatus(@Param("status") AppointmentStatus status);

    @Query("SELECT a FROM Appointment a JOIN FETCH a.client c JOIN FETCH c.user " +
           "JOIN FETCH a.barber b JOIN FETCH b.user JOIN FETCH a.service " +
           "WHERE a.appointmentDate = :date ORDER BY a.startTime")
    List<Appointment> findByDateWithDetails(@Param("date") LocalDate date);
}
