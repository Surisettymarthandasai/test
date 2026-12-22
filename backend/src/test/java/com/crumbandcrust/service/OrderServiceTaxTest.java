package com.crumbandcrust.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.crumbandcrust.config.BakeryProperties;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import org.junit.jupiter.api.Test;

class OrderServiceTaxTest {

    private final BakeryProperties props = new BakeryProperties(
            "Asia/Kolkata", 8, 20, new BigDecimal("0.05"), 20
    );
    private final Clock fixedClock = Clock.fixed(
            Instant.parse("2026-12-22T04:00:00Z"), ZoneId.of("Asia/Kolkata")
    );
    private final OrderService service = new OrderService(null, null, props, fixedClock);

    @Test
    void taxMatchesAcceptanceCriteriaExample() {
        BigDecimal subtotal = new BigDecimal("250.00");
        BigDecimal tax = service.calculateTax(subtotal);
        assertEquals(new BigDecimal("12.50"), tax);
        assertEquals(new BigDecimal("262.50"), subtotal.add(tax));
    }

    @Test
    void taxRoundsHalfUpToTwoDecimals() {
        // 10.10 * 0.05 = 0.505 -> 0.51 HALF_UP
        assertEquals(new BigDecimal("0.51"), service.calculateTax(new BigDecimal("10.10")));
        // 10.30 * 0.05 = 0.515 -> 0.52 HALF_UP
        assertEquals(new BigDecimal("0.52"), service.calculateTax(new BigDecimal("10.30")));
    }
}
