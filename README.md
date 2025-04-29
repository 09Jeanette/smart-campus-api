

---

# Smart Campus Portal API

The Smart Campus Portal API is a backend service for managing various aspects of a campus portal. This API supports functionalities such as user authentication, room bookings, timetable management, maintenance reporting, and more.

## Running the Application
**Clone The Application**
### Step 1: Create a .env File
In the root directory of the project, create a `.env` file and add the following variables:

```bash
PORT=8000  
MONGO_URI=mongodb+srv://smart-campus:OMf8iQZhWK4rzNex@cluster0.ihmuvgc.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=your_jwt_secret
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Start the Server
```bash
npx nodemon server.js
```

### Step 4: Verify Server Status
When running successfully, you'll see:
- Server running on port 8000
- MongoDB connected: [MongoDB Cluster Address]
- API available at: http://localhost:8000

## API Setup and Testing Guide

### API Testing with Postman
Use Postman to test the API endpoints. Ensure you include the JWT token in the Authorization header for protected routes.

## Role-Based Authentication API (Student, Lecturer, Admin)

### Features
- Register/login with **email & password**
- JWT-based authentication
- Role-based access control
- Protected routes for:
  - Student only
  - Lecturer only
  - Admin only
  - Any authenticated user
- Passwords hashed with bcrypt
- Email format validation

### API Endpoints

1. **Register a new user (POST /api/auth/register)**
    ```json
    {
  "name": "John",
  "surname": "Doe",
  "role": "student",
  "studentNumber": "219123456",
  "password": "StrongP@ssword1"
    }
    ```

    ```json
  {
  "name": "Admin",
  "surname": "User",
  "password": "Admin@123",
  "role": "admin",
  "staffNumber": "A001" // Optional for admin
  }
  ```
     ✅ Student email auto-generated as: 219123456@tut4life.ac.za
     ✅ Lecturer email auto-generated as: j.doe@tut.ac.za
     ✅ Admin email auto-generated as: a.user@admin.tut.ac.z

2. **Login user (POST /api/auth/login)**
    ```json
    {
  "username": "219123456", // can also use staffNumber or generated email
  "password": "StrongP@ssword1"
    }
    ```
    Expected Response:
    ```json
    {
      "_id": "6808f8ad8638e4c8aa9f863d",
      "username": "user@example.com",
      "role": "student",
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY4MDhmOGFkODYzOGU0YzhhYTlmODYzZCIsInJvbGUiOiJzdHVkZW50IiwiaWF0IjoxNzQ1NDE5MjU3LCJleHAiOjE3NDU1MDU2NTd9.gqUlf7PbuCWXJdzZNdmAOEMOUP58_Li-DiJG4GL9xAI"
    }
    ```

### How to Use the JWT Token
1. Use the Token in Protected Routes
    - To access any protected endpoint, copy the token from the response and include it in the Authorization header of your next request.
    - Example with Postman:
        - Go to Headers
        - Add:
            - Key: `Authorization`
            - Value: `Bearer <Token>`

The token expires after 1 hour.


---


# Room Booking System API
## Table of Contents
### API Endpoints

1. Rooms

2. Bookings

3. Testing Data

### Room Examples

1. Booking Examples

2. Setup Instructions


#### API Endpoints
- Rooms
* Create a Room (Admin only)
**POST /api/rooms**
Request Body:
```json
{
  "name": "LH-101",
  "capacity": 80,
  "type": "lecture-hall",
  "building": "Science Block",
  "equipment": ["projector", "whiteboard"],
  "description": "Main lecture hall"
}
```

* Get All Rooms
**GET /api/rooms**

* Get All Available Rooms
**GET /api/rooms/available**

* Get Available Rooms by Type
**GET /api/rooms/available?type=lecture-hall**

* Update Room Details (Admin only)
**PUT /api/rooms/:room_id**
Request Body:
```json
{
  "capacity": 100,
  "equipment": ["projector", "whiteboard", "sound-system"]
}
```

* Delete Room (Admin only)
**DELETE /api/rooms/:id**

#### Rooms API Endpoints Summary

| Method | Endpoint                    | Description                        | Access        |
|--------|-----------------------------|------------------------------------|---------------|
| POST   | `/api/rooms`                | Create a new room                  | Admin only    |
| GET    | `/api/rooms`                | Get all rooms                      | Authenticated |
| GET    | `/api/rooms/available`   or `/api/rooms/available?type=lecture-hall`   | Get all available rooms/ by type        | Authenticated |
| PUT    | `/api/rooms/:id/availability` | Set room availability              | Admin only    |

- Bookings

* Create Booking
**POST /api/bookings/room/:roomId**

Request Body:

```json
{
  "startTime": "2023-11-15T09:00:00Z",
  "endTime": "2023-11-15T11:00:00Z",
  "purpose": "CS101 Lecture",
  "description": "Introduction to Programming"
}
```

* Get User Bookings
**GET /api/bookings/my-bookings**

* Get Booking Details
**GET /api/bookings/:bookingId**

* Cancel Booking
**PUT /api/bookings/:bookingId/cancel**


#### Bookings API Endpoints summary

| Method | Endpoint                            | Description           | Access        |
|--------|-------------------------------------|-----------------------|---------------|
| POST   | `/api/bookings/room/:roomId`        | Create a booking      | Authenticated |
| GET    | `/api/bookings/my-bookings`         | Get user bookings     | Authenticated |
| GET    | `/api/bookings/:bookingId`          | Get booking details   | Authenticated |
| PUT    | `/api/bookings/:bookingId/cancel`   | Cancel a booking      | Authenticated |
