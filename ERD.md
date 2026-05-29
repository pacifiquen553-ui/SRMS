# SRMS Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    CUSTOMER {
        int id PK
        string customerNumber
        string firstName
        string lastName
        string telephone
        string address
    }
    PRODUCT {
        int id PK
        string productCode
        string productName
        int quantitySold
        decimal unitPrice
    }
    SALE {
        int id PK
        string invoiceNumber
        date salesDate
        string paymentMethod
        decimal totalAmountPaid
    }

    CUSTOMER ||--o{ SALE : "has"
    PRODUCT ||--o{ SALE : "has"
```

## Cardinality

- Customer (0,N) — Sale (1,1)
- Product (0,N) — Sale (1,1)

This ERD shows:
- `Customer.id` is PK in `customers`
- `Product.id` is PK in `products`
- `Sale.id` is PK in `sales`
- `sales.customer_id` is FK to `customers.id`
- `sales.product_id` is FK to `products.id`
