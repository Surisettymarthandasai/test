package com.crumbandcrust.controller;

import com.crumbandcrust.dto.MenuItemDto;
import com.crumbandcrust.service.MenuService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/menu")
public class MenuController {

    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    @GetMapping
    public List<MenuItemDto> getMenu() {
        return menuService.getAllMenuItems();
    }
}
