Auth
  POST /api/v1/auth/register
  POST /api/v1/auth/login

Shipments
  POST /api/v1/shipments
  GET /api/v1/shipments/my
  GET /api/v1/shipments/:trackingId
  GET /api/v1/shipments/track/:trackingId
  PUT /api/v1/shipments/:id/status
  DELETE /api/v1/shipments/:id


Logistics Shipment Tracking API

Production-ready backend built with Node.js, Express, MongoDB, and Redis.

Protected routes require:
Authorization: Bearer <JWT_TOKEN>
JWT is obtained via login.

🧑‍💼 AUTH ROUTES

1️⃣ Register User
POST /auth/register
Auth Required: No

Request Body
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "123456"
}
Success Response
{
  "success": true,
  "data": {
    "token": "jwt_token_here"
  }
}


2️⃣ Login User
POST /auth/login
Auth Required:No

Request Body
{
  "email": "john@example.com",
  "password": "123456"
}
Success Response
{
  "success": true,
  "data": {
    "token": "jwt_token_here"
  }
}


📦 SHIPMENT ROUTES
3️⃣ Create Shipment
POST /shipments
Auth Required:Yes (User)

Request Body
{
  "origin": "Delhi",
  "destination": "Mumbai"
}
Success Response
{
  "success": true,
  "data": {
    "_id": "6999615077fb94ea3382155c",
    "trackingId": "4c392f64-9584-4852-9025-077f0474d6fb",
    "status": "CREATED",
    "origin": "Delhi",
    "destination": "Mumbai",
    "createdAt": "2026-02-22T05:48:26.375Z"
  }
}


4️⃣ Get My Shipments (Paginated)
GET /shipments/my?page=1&limit=5
Auth Required:Yes (User)

Query Parameters
Parameter	 Description	    Default
page	     Page number	    1
limit	     Items per page	  5
Success Response
{
  "success": true,
  "data": {
    "total": 10,
    "page": 1,
    "pages": 2,
    "shipments": []
  }
}


5️⃣ Get Shipment by Tracking ID (Private)
GET /shipments/:trackingId
Auth Required: ✅ Yes (Owner or Admin)

Success Response
{
  "success": true,
  "data": {
    "_id": "...",
    "trackingId": "...",
    "status": "IN_TRANSIT",
    "origin": "Delhi",
    "destination": "Mumbai"
  }
}


6️⃣ Public Tracking (Cached with Redis)
GET /shipments/track/:trackingId
Auth Required:  No

Behavior
First request → "source": "database"
Subsequent requests → "source": "cache"
Cache TTL: 5 minutes
Cache invalidated when shipment status updates

Success Response
{
  "success": true,
  "source": "database",
  "data": {
    "trackingId": "...",
    "currentStatus": "IN_TRANSIT",
    "timeline": [
      {
        "status": "CREATED",
        "location": "Delhi",
        "note": "Shipment created",
        "createdAt": "..."
      }
    ]
  }
}


7️⃣ Update Shipment Status
PUT /shipments/:id/status
Auth Required: ✅ Yes (Admin Only)

Valid Status Values
CREATED
IN_TRANSIT
DELIVERED
CANCELLED

Request Body
{
  "status": "DELIVERED",
  "location": "Mumbai",
  "note": "Package delivered"
}
Success Response
{
  "success": true,
  "data": {
    "message": "Shipment status updated"
  }
}
Side Effects
Updates shipment status
Creates tracking log entry
Invalidates Redis cache


8️⃣ Delete Shipment

DELETE /shipments/:id
Auth Required: ✅ Yes (Admin Only)

Success Response
{
  "success": true,
  "data": {
    "message": "Shipment deleted successfully"
  }
}

🧾 Error Response Format
All errors follow standardized format:

{
  "success": false,
  "message": "Error description here"
}


Security Features
JWT Authentication
Role-Based Access Control (RBAC)
Ownership Validation
Helmet Security Headers
CORS Protection
Rate Limiting (100 requests / 15 minutes)
Joi Input Validation
Centralized Error Handling
Redis Read-Through Caching
Cache Invalidation Strategy
Structured Logging (Winston)
Graceful Shutdown Handling