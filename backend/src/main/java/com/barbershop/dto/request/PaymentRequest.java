package com.barbershop.dto.request;
import com.barbershop.enums.PaymentMethod;
import jakarta.validation.constraints.*; import lombok.Data;
@Data public class PaymentRequest {
    @NotNull private Long appointmentId;
    @NotNull private PaymentMethod paymentMethod;
}
