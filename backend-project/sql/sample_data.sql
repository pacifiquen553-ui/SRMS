USE SRMS;

INSERT INTO customers (customerNumber, firstName, lastName, telephone, address) VALUES
('CUST001', 'Amina', 'Njoroge', '+254700123456', 'Nairobi, Kenya'),
('CUST002', 'Brian', 'Kimani', '+254711987654', 'Mombasa, Kenya'),
('CUST003', 'Carol', 'Mwangi', '+254722345678', 'Kisumu, Kenya');

INSERT INTO products (productCode, productName, quantitySold, unitPrice) VALUES
('PRD001', 'Executive Desk Chair', 1, 8950.00),
('PRD002', 'Wireless Barcode Scanner', 0, 6400.00),
('PRD003', 'Receipt Printer', 0, 7200.00);

INSERT INTO sales (invoiceNumber, customer_id, product_id, salesDate, paymentMethod, totalAmountPaid) VALUES
('INV001', 1, 1, CURDATE(), 'Cash', 8950.00);
