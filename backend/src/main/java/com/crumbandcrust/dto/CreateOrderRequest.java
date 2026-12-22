package com.crumbandcrust.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.List;

public record CreateOrderRequest(
        @NotBlank(message = "Name is required.")
        @Size(max = 120, message = "Name must be 120 characters or fewer.")
        String customerName,

        @NotBlank(message = "Phone number is required.")
        @Pattern(regexp = "^[6-9]\\d{9}$", message = "Enter a valid 10-digit Indian mobile number starting with 6–9.")
        String phone,

        @NotNull(message = "Pickup time is required.")
        LocalDateTime pickupTime,

        @NotEmpty(message = "Add at least one item before placing an order.")
        @Valid
        List<OrderItemRequest> items
) {
    public record OrderItemRequest(
            @NotNull(message = "Menu item ID is required.")
            Long menuItemId,

            @NotNull(message = "Quantity is required.")
            @Min(value = 1, message = "Quantity must be at least 1.")
            @Max(value = 20, message = "Maximum quantity per item is 20.")
            Integer quantity
    ) {
    }
}
