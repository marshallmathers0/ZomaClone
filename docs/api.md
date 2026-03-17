# API Documentation

## Base URL

```
http://localhost:4000/api
```

## Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_token>
```



---

## User Routes

### POST `/user/register`

Register a new user account.

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response:**

```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Status Codes:**

- `200`: Success
- `400`: User already exists
- `500`: Server error

---

### POST `/user/login`



Login to existing account.

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response:**

```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Status Codes:**

- `200`: Success
- `400`: Invalid credentials
- `404`: User doesn't exist

---

## Food Routes

### POST `/food/add`

Add a new food item (Admin only).

**Headers:**

```
Content-Type: multipart/form-data
```

**Request Body:**

```json
{
  "name": "Margherita Pizza",
  "description": "Classic cheese pizza",
  "price": 12.99,
  "category": "Pizza",
  "restaurantId": "507f1f77bcf86cd799439011",
  "image": "<file>"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Food added successfully"
}
```

---

### GET `/food/list`

Get all food items.

**Query Parameters:**

- `restaurantId` (optional): Filter by restaurant

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Margherita Pizza",
      "description": "Classic cheese pizza",
      "price": 12.99,
      "category": "Pizza",
      "image": "image_1234567890.png",
      "restaurantId": "507f1f77bcf86cd799439011"
    }
  ]
}
```

---

### POST `/food/remove`

Remove a food item (Admin only).

**Request Body:**

```json
{
  "id": "507f1f77bcf86cd799439011"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Food removed successfully"
}
```

---

## Restaurant Routes

### GET `/restaurant/list`

Get all restaurants.

**Query Parameters:**

- `cuisine` (optional): Filter by cuisine type
- `location` (optional): Filter by location

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Italian Bistro",
      "cuisine": "Italian",
      "location": "Downtown",
      "rating": 4.5,
      "deliveryTime": "30-40 min"
    }
  ]
}
```

---

### GET `/restaurant/:id`

Get restaurant details by ID.

**Response:**

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Italian Bistro",
    "cuisine": "Italian",
    "location": "Downtown",
    "rating": 4.5,
    "deliveryTime": "30-40 min",
    "menu": [...]
  }
}
```

---

## Cart Routes

### POST `/cart/add`

Add item to cart (Requires authentication).

**Request Body:**

```json
{
  "itemId": "507f1f77bcf86cd799439011",
  "quantity": 2
}
```

**Response:**

```json
{
  "success": true,
  "message": "Item added to cart"
}
```

---

### POST `/cart/remove`

Remove item from cart (Requires authentication).

**Request Body:**

```json
{
  "itemId": "507f1f77bcf86cd799439011"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Item removed from cart"
}
```

---

### POST `/cart/get`

Get user's cart (Requires authentication).

**Request Body:**

```json
{
  "userId": "507f1f77bcf86cd799439011"
}
```

**Response:**

```json
{
  "success": true,
  "cartData": {
    "507f1f77bcf86cd799439011": 2,
    "507f1f77bcf86cd799439012": 1
  }
}
```


---

## Order Routes

### POST `/order/place`

Place a new order (Requires authentication).

**Request Body:**

```json
{
  "userId": "507f1f77bcf86cd799439011",
  "items": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Margherita Pizza",
      "price": 12.99,
      "quantity": 2
    }
  ],
  "amount": 27.98,
  "address": {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipcode": "10001",
    "country": "USA",
    "phone": "1234567890"
  }
}
```

**Response (Stripe Payment):**

```json
{
  "success": true,
  "session_url": "https://checkout.stripe.com/pay/cs_test_..."
}
```

**Response (COD):**

```json
{
  "success": true,
  "message": "Order placed successfully"
}
```

---

### POST `/order/verify`

Verify Stripe payment.

**Request Body:**

```json
{
  "orderId": "507f1f77bcf86cd799439011",
  "success": "true"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Payment verified"
}
```

---

### POST `/order/userorders`

Get user's order history (Requires authentication).

**Request Body:**

```json
{
  "userId": "507f1f77bcf86cd799439011"
}
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "userId": "507f1f77bcf86cd799439011",
      "items": [...],
      "amount": 27.98,
      "address": {...},
      "status": "Food Processing",
      "date": "2025-11-14T10:30:00.000Z",
      "payment": true
    }
  ]
}
```

---

### GET `/order/list`

Get all orders (Admin only).

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "userId": "507f1f77bcf86cd799439011",
      "items": [...],
      "amount": 27.98,
      "status": "Food Processing"
    }
  ]
}
```

---

### POST `/order/status`

Update order status (Admin only).

**Request Body:**

```json
{
  "orderId": "507f1f77bcf86cd799439011",
  "status": "Out for delivery"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Status updated"
}
```

---

## Error Responses

All endpoints may return error responses in the following format:

```json
{
  "success": false,
  "message": "Error description here"
}
```

**Common Status Codes:**

- `400`: Bad Request
- `401`: Unauthorized
- `404`: Not Found
- `500`: Internal Server Error

---

## Rate Limiting

API requests are limited to:

- 100 requests per 15 minutes per IP address
- 1000 requests per day per user account

---

## Testing

The API includes a comprehensive test suite with 150+ test cases covering:

- Unit tests for models and utilities
- Integration tests for all routes
- End-to-end system tests

Run tests:

```bash
cd backend
npm test
```

---

## Webhooks

### Stripe Webhook

Endpoint: `/api/webhook/stripe`

Listens for Stripe payment events to update order status automatically.

---

## Notes

- All dates are in ISO 8601 format
- Prices are in USD
- File uploads (food images) are limited to 5MB
- Supported image formats: JPG, PNG, WEBP
