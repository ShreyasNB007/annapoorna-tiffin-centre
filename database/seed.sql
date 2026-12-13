INSERT IGNORE INTO kitchens
(kitchen_id, kitchen_name, location)
VALUES
(1, 'Kitchen 1', 'Hebbal, Mysuru'),
(2, 'Kitchen 2', 'Saraswathipuram, Mysuru');

INSERT IGNORE INTO offices
(office_id, office_name, location, kitchen_id)
VALUES
(1, 'Hebbal Software Office', 'Hebbal', 1),
(2, 'Saraswathipuram Bank Branch', 'Saraswathipuram', 2),
(3, 'Law College Office', 'Mysuru', 2),
(4, 'Hospital Admin', 'Mysuru', 2);

SET @demo_date = DATE(
    UTC_TIMESTAMP() + INTERVAL 330 MINUTE
);

DELETE FROM orders
WHERE is_demo = TRUE
AND order_date = @demo_date;

INSERT INTO orders (
    office_id,
    kitchen_id,
    veg_quantity,
    non_veg_quantity,
    order_date,
    ordered_at,
    status,
    is_demo,
    rejection_reason
)
VALUES
(
    1, 1, 40, 20,
    @demo_date,
    TIMESTAMP(@demo_date, '03:42:00'),
    'ACCEPTED', TRUE, NULL
),
(
    2, 2, 15, 0,
    @demo_date,
    TIMESTAMP(@demo_date, '04:28:00'),
    'ACCEPTED', TRUE, NULL
),
(
    3, 2, 0, 10,
    @demo_date,
    TIMESTAMP(@demo_date, '04:34:00'),
    'REJECTED_LATE', TRUE,
    'Order placed after the 10 AM cutoff'
),
(
    4, 2, 30, 0,
    @demo_date,
    TIMESTAMP(@demo_date, '03:10:00'),
    'ACCEPTED', TRUE, NULL
);