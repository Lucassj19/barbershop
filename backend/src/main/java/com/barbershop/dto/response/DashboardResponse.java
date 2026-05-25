package com.barbershop.dto.response;
import lombok.Builder; import lombok.Data; import java.math.BigDecimal; import java.util.List; import java.util.Map;
@Data @Builder public class DashboardResponse {
    private Long totalAppointmentsToday; private Long totalAppointmentsMonth;
    private BigDecimal revenueToday; private BigDecimal revenueMonth;
    private Long totalClients; private Long totalBarbers;
    private Long pendingAppointments; private Long completedAppointments;
    private List<AppointmentResponse> todayAppointments;
    private Map<String, Long> appointmentsByStatus;
}
