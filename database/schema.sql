CREATE TABLE IF NOT EXISTS kitchens (
    kitchen_id INT AUTO_INCREMENT PRIMARY KEY,
    kitchen_name VARCHAR(100) NOT NULL UNIQUE,
    location VARCHAR(150) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS offices (
    office_id INT AUTO_INCREMENT PRIMARY KEY,
    office_name VARCHAR(150) NOT NULL UNIQUE,
    location VARCHAR(150) NOT NULL,
    kitchen_id INT NOT NULL,

    FOREIGN KEY (kitchen_id)
        REFERENCES kitchens(kitchen_id)
);

CREATE TABLE IF NOT EXISTS orders (
    order_id INT AUTO_INCREMENT PRIMARY KEY,

    office_id INT NOT NULL,
    kitchen_id INT NOT NULL,

    veg_quantity INT NOT NULL DEFAULT 0,
    non_veg_quantity INT NOT NULL DEFAULT 0,

    order_date DATE NOT NULL,
    ordered_at DATETIME(3) NOT NULL,

    status ENUM(
        'ACCEPTED',
        'REJECTED_LATE'
    ) NOT NULL,

    is_demo BOOLEAN NOT NULL DEFAULT FALSE,

    rejection_reason VARCHAR(255),

    FOREIGN KEY (office_id)
        REFERENCES offices(office_id),

    FOREIGN KEY (kitchen_id)
        REFERENCES kitchens(kitchen_id),

    CHECK (veg_quantity >= 0),
    CHECK (non_veg_quantity >= 0),
    CHECK (veg_quantity + non_veg_quantity > 0),

    INDEX idx_daily_kitchen (
        order_date,
        is_demo,
        status,
        kitchen_id
    )
);