package com.crumbandcrust.dto;

import com.crumbandcrust.entity.Order;
import com.crumbandcrust.entity.OrderItem;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;

public record OrderResponse(
        String reference,
        String customerName,
        String phone,
        LocalDateTime pickupTime,
        List<OrderItemSummary> items,
        BigDecimal subtotal,
        BigDecimal tax,
        BigDecimal total,
        Instant createdAt
) {
    public record OrderItemSummary(
            Long menuItemId,
            String name,
            int quantity,
            BigDecimal unitPrice,
            BigDecimal lineTotal
    ) {
        public static OrderItemSummary from(OrderItem item) {
            BigDecimal lineTotal = item.getUnitPrice()
                    .multiply(BigDecimal.valueOf(item.getQuantity()));
            return new OrderItemSummary(
                    item.getMenuItem().getId(),
                    item.getMenuItem().getName(),
                    item.getQuantity(),
                    item.getUnitPrice(),
                    lineTotal
            );
        }
    }

    public static OrderResponse from(Order order) {
        List<OrderItemSummary> summaries = order.getItems().stream()
                .map(OrderItemSummary::from)
                .toList();
        return new OrderResponse(
                order.getReference(),
                order.getCustomerName(),
                order.getPhone(),
                order.getPickupTime(),
                summaries,
                order.getSubtotal(),
                order.getTax(),
                order.getTotal(),
                order.getCreatedAt()
        );
    }
}
