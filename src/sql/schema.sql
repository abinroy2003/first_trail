-- Create database
CREATE DATABASE amphenol_db;
USE amphenol_db;

-- Master stocks table
CREATE TABLE stocks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    itemCode VARCHAR(50) NOT NULL,
    invoiceNo VARCHAR(50),
    poNo VARCHAR(50),
    supplier VARCHAR(100),
    batchNo VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Purchases table
CREATE TABLE purchases (
    id INT AUTO_INCREMENT PRIMARY KEY,
    stock_id INT NOT NULL,
    quantity INT NOT NULL,
    purchase_date DATE NOT NULL,
    FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE
);

-- Transfers table
CREATE TABLE transfers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    stock_id INT NOT NULL,
    from_location VARCHAR(100) NOT NULL,
    to_location VARCHAR(100) NOT NULL,
    quantity INT NOT NULL,
    transfer_date DATE NOT NULL,
    FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE
);

-- Consumption table
CREATE TABLE consumption (
    id INT AUTO_INCREMENT PRIMARY KEY,
    stock_id INT NOT NULL,
    quantity INT NOT NULL,
    consumed_by VARCHAR(100),
    consumption_date DATE NOT NULL,
    FOREIGN KEY (stock_id) REFERENCES stocks(id) ON DELETE CASCADE
);



