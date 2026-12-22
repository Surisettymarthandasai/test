CREATE TABLE menu_item (
    id          BIGINT         NOT NULL AUTO_INCREMENT,
    name        VARCHAR(120)   NOT NULL,
    description VARCHAR(400)   NOT NULL,
    category    VARCHAR(20)    NOT NULL,
    price       DECIMAL(10, 2) NOT NULL,
    created_at  TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT chk_menu_category CHECK (category IN ('BREADS', 'PASTRIES', 'CAKES')),
    CONSTRAINT chk_menu_price_positive CHECK (price > 0)
);

CREATE TABLE orders (
    id              BIGINT         NOT NULL AUTO_INCREMENT,
    reference       VARCHAR(40)    NOT NULL,
    idempotency_key VARCHAR(64)    NULL,
    customer_name   VARCHAR(120)   NOT NULL,
    phone           VARCHAR(10)    NOT NULL,
    pickup_time     DATETIME       NOT NULL,
    subtotal        DECIMAL(10, 2) NOT NULL,
    tax             DECIMAL(10, 2) NOT NULL,
    total           DECIMAL(10, 2) NOT NULL,
    created_at      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uq_orders_reference UNIQUE (reference),
    CONSTRAINT uq_orders_idempotency_key UNIQUE (idempotency_key),
    CONSTRAINT chk_orders_totals CHECK (subtotal >= 0 AND tax >= 0 AND total >= subtotal)
);

CREATE INDEX idx_orders_pickup_time ON orders (pickup_time);

CREATE TABLE order_item (
    id           BIGINT         NOT NULL AUTO_INCREMENT,
    order_id     BIGINT         NOT NULL,
    menu_item_id BIGINT         NOT NULL,
    quantity     INT            NOT NULL,
    unit_price   DECIMAL(10, 2) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_order_item_order FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
    CONSTRAINT fk_order_item_menu_item FOREIGN KEY (menu_item_id) REFERENCES menu_item (id) ON DELETE RESTRICT,
    CONSTRAINT chk_order_item_quantity CHECK (quantity BETWEEN 1 AND 20),
    CONSTRAINT chk_order_item_unit_price CHECK (unit_price > 0)
);

CREATE INDEX idx_order_item_order_id ON order_item (order_id);
CREATE INDEX idx_order_item_menu_item_id ON order_item (menu_item_id);
