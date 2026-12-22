package com.crumbandcrust.dto;

import com.crumbandcrust.entity.MenuCategory;
import com.crumbandcrust.entity.MenuItem;
import java.math.BigDecimal;

public record MenuItemDto(
        Long id,
        String name,
        String description,
        MenuCategory category,
        BigDecimal price
) {
    public static MenuItemDto from(MenuItem item) {
        return new MenuItemDto(
                item.getId(),
                item.getName(),
                item.getDescription(),
                item.getCategory(),
                item.getPrice()
        );
    }
}
