package com.crumbandcrust.config;

import java.math.BigDecimal;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.bakery")
public record BakeryProperties(
        String timezone,
        int openHour,
        int closeHour,
        BigDecimal taxRate,
        int maxItemQuantity
) {
}
