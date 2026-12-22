package com.crumbandcrust.repository;

import com.crumbandcrust.entity.Order;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    @EntityGraph(attributePaths = {"items", "items.menuItem"})
    List<Order> findAllByOrderByPickupTimeAscIdAsc();

    @EntityGraph(attributePaths = {"items", "items.menuItem"})
    Optional<Order> findByIdempotencyKey(String idempotencyKey);
}
