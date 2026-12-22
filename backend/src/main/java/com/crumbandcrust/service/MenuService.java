package com.crumbandcrust.service;

import com.crumbandcrust.dto.MenuItemDto;
import com.crumbandcrust.repository.MenuItemRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MenuService {

    private final MenuItemRepository menuItemRepository;

    public MenuService(MenuItemRepository menuItemRepository) {
        this.menuItemRepository = menuItemRepository;
    }

    @Transactional(readOnly = true)
    public List<MenuItemDto> getAllMenuItems() {
        return menuItemRepository.findAllByOrderByIdAsc().stream()
                .map(MenuItemDto::from)
                .toList();
    }
}
