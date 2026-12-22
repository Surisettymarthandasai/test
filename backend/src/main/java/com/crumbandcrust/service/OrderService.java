package com.crumbandcrust.service;

import com.crumbandcrust.config.BakeryProperties;
import com.crumbandcrust.dto.CreateOrderRequest;
import com.crumbandcrust.dto.OrderResponse;
import com.crumbandcrust.entity.MenuItem;
import com.crumbandcrust.entity.Order;
import com.crumbandcrust.entity.OrderItem;
import com.crumbandcrust.exception.OrderValidationException;
import com.crumbandcrust.repository.MenuItemRepository;
import com.crumbandcrust.repository.OrderRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {

    private static final long REFERENCE_BASE = 1000L;

    private final OrderRepository orderRepository;
    private final MenuItemRepository menuItemRepository;
    private final BakeryProperties bakeryProperties;
    private final Clock bakeryClock;

    public OrderService(
            OrderRepository orderRepository,
            MenuItemRepository menuItemRepository,
            BakeryProperties bakeryProperties,
            Clock bakeryClock
    ) {
        this.orderRepository = orderRepository;
        this.menuItemRepository = menuItemRepository;
        this.bakeryProperties = bakeryProperties;
        this.bakeryClock = bakeryClock;
    }

    @Transactional
    public OrderResponse createOrder(CreateOrderRequest request, String rawIdempotencyKey) {
        String idempotencyKey = normalizeIdempotencyKey(rawIdempotencyKey);
        if (idempotencyKey != null) {
            Optional<Order> existing = orderRepository.findByIdempotencyKey(idempotencyKey);
            if (existing.isPresent()) {
                return OrderResponse.from(existing.get());
            }
        }

        validatePickupTime(request.pickupTime());
        Map<Long, Integer> mergedQuantities = mergeAndValidateQuantities(request.items());
        Map<Long, MenuItem> menuById = loadAndVerifyMenuItems(mergedQuantities);

        BigDecimal subtotal = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        for (Map.Entry<Long, Integer> entry : mergedQuantities.entrySet()) {
            MenuItem item = menuById.get(entry.getKey());
            BigDecimal lineTotal = item.getPrice()
                    .multiply(BigDecimal.valueOf(entry.getValue()));
            subtotal = subtotal.add(lineTotal);
        }

        BigDecimal tax = calculateTax(subtotal);
        BigDecimal total = subtotal.add(tax).setScale(2, RoundingMode.HALF_UP);
        Instant now = bakeryClock.instant();

        // Insert with a unique temporary reference, then replace with CC-{1000+id} atomically.
        String tempRef = "TMP-" + UUID.randomUUID();
        Order order = new Order(
                tempRef,
                idempotencyKey,
                request.customerName().trim(),
                request.phone().trim(),
                request.pickupTime(),
                subtotal.setScale(2, RoundingMode.HALF_UP),
                tax,
                total,
                now
        );

        for (Map.Entry<Long, Integer> entry : mergedQuantities.entrySet()) {
            MenuItem menuItem = menuById.get(entry.getKey());
            order.addItem(new OrderItem(menuItem, entry.getValue(), menuItem.getPrice()));
        }

        Order saved = orderRepository.saveAndFlush(order);
        saved.setReference("CC-" + (REFERENCE_BASE + saved.getId()));
        saved = orderRepository.save(saved);

        return OrderResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getOrdersForAdmin() {
        return orderRepository.findAllByOrderByPickupTimeAscIdAsc().stream()
                .map(OrderResponse::from)
                .toList();
    }

    BigDecimal calculateTax(BigDecimal subtotal) {
        return subtotal
                .multiply(bakeryProperties.taxRate())
                .setScale(2, RoundingMode.HALF_UP);
    }

    private void validatePickupTime(LocalDateTime pickupTime) {
        LocalDateTime now = LocalDateTime.now(bakeryClock);
        if (!pickupTime.isAfter(now)) {
            throw new OrderValidationException(
                    "Pickup time must be in the future.",
                    Map.of("pickupTime", "Choose a pickup time in the future.")
            );
        }

        LocalTime openTime = LocalTime.of(bakeryProperties.openHour(), 0);
        LocalTime closeTime = LocalTime.of(bakeryProperties.closeHour(), 0);
        LocalTime selectedTime = pickupTime.toLocalTime();
        if (selectedTime.isBefore(openTime) || selectedTime.isAfter(closeTime)) {
            throw new OrderValidationException(
                    "Pickup time is outside bakery hours.",
                    Map.of("pickupTime", String.format(
                            "Pickup time must be between %02d:00 and %02d:00.",
                            bakeryProperties.openHour(),
                            bakeryProperties.closeHour()
                    ))
            );
        }
    }

    private Map<Long, Integer> mergeAndValidateQuantities(List<CreateOrderRequest.OrderItemRequest> items) {
        if (items == null || items.isEmpty()) {
            throw new OrderValidationException(
                    "Add at least one item before placing an order.",
                    Map.of("items", "Your cart is empty.")
            );
        }

        int maxQty = bakeryProperties.maxItemQuantity();
        Map<Long, Integer> merged = new LinkedHashMap<>();
        for (CreateOrderRequest.OrderItemRequest line : items) {
            int nextQty = merged.getOrDefault(line.menuItemId(), 0) + line.quantity();
            if (nextQty > maxQty) {
                throw new OrderValidationException(
                        "Item quantity exceeds the allowed limit.",
                        Map.of("items", "Maximum quantity per item is " + maxQty + ".")
                );
            }
            merged.put(line.menuItemId(), nextQty);
        }
        return merged;
    }

    private Map<Long, MenuItem> loadAndVerifyMenuItems(Map<Long, Integer> mergedQuantities) {
        List<MenuItem> found = menuItemRepository.findAllById(mergedQuantities.keySet());
        Map<Long, MenuItem> byId = found.stream()
                .collect(Collectors.toMap(MenuItem::getId, Function.identity()));

        for (Long id : mergedQuantities.keySet()) {
            if (!byId.containsKey(id)) {
                throw new OrderValidationException(
                        "One or more items in your cart are no longer available.",
                        Map.of("items", "Unknown menu item ID: " + id)
                );
            }
        }
        return byId;
    }

    private String normalizeIdempotencyKey(String rawKey) {
        if (rawKey == null || rawKey.isBlank()) {
            return null;
        }
        String trimmed = rawKey.trim();
        return trimmed.length() <= 64 ? trimmed : trimmed.substring(0, 64);
    }
}
