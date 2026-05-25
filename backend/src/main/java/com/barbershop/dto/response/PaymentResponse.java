package com.barbershop.dto.response;
import com.barbershop.enums.PaymentMethod; import com.barbershop.enums.PaymentStatus;
import lombok.Builder; import lombok.Data; import java.math.BigDecimal; import java.time.LocalDateTime;
@Data @Builder public class PaymentResponse {
    private Long id; private Long appointmentId; private BigDecimal amount;
    private PaymentMethod paymentMethod; private PaymentStatus status;
    private LocalDateTime paidAt; private LocalDateTime createdAt;
}
