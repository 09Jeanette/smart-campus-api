# Smart Campus Portal API

The Smart Campus Portal API is a backend service for managing various aspects of a campus portal. This API supports functionalities such as user authentication, room bookings, timetable management, maintenance reporting, and more.

## Running the Application

### Step 1: Create a .env File
In the root directory of the project, create a `.env` file and add the following variables:

```bash
PORT=8000  # Replace with your preferred port
MONGO_URI=mongodb+srv://smart-campus:OMf8iQZhWK4rzNex@cluster0.ihmuvgc.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=your_jwt_secret
```

# API Setup and Testing Guide

## Installation

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start the Server
```bash
npx nodemon server.js
```

### Step 3: Verify Server Status

# When running successfully, you'll see:

- Server running on port 8000
- MongoDB connected: [MongoDB Cluster Address]
- API available at: http://localhost:8000

Port can be customized in .env file

## API Testing with Postman



# Smart Campus Portal - Room Management API

## API Endpoints

## Room Management API Endpoints

| Route                      | Method | Description                                  |
|----------------------------|--------|----------------------------------------------|
| `/rooms`                   | POST   | Create a new room                            |
| `/rooms`                   | GET    | Get all rooms                                |
| `/rooms/:id/availability`  | PUT    | Update room booking with validation          |
| `/rooms/available`         | GET    | Get all available rooms  specify date and time |
| `/rooms/booked`            | GET    | Get all currently/future booked rooms        |
| `/rooms/soon-available`    | GET    | Get rooms becoming available in < 15 min     |

GET /rooms/available?startDate=2025-04-25T08:00:00&endDate=2025-04-25T10:00:00

## Summary of Authorization

| Route                      | Method | Roles Allowed                     | Description                                  |
|----------------------------|--------|-----------------------------------|----------------------------------------------|
| `/rooms`                   | POST   | `admin`                           | Create a new room                            |
| `/rooms`                   | GET    | All authenticated users           | Get all rooms                                |
| `/rooms/:id/availability`  | PUT    | `admin`, `lecture`                | Update room booking with validation          |
| `/rooms/available`         | GET    | All authenticated users           | Get available (not booked) rooms             |
| `/rooms/booked`            | GET    | All authenticated users           | Get currently/future booked rooms            |
| `/rooms/soon-available`    | GET    | All authenticated users           | Get rooms becoming available in < 1 hour     |
| `/rooms/my-bookings`       | GET    | `student`, `lecture`              | Get current user's bookings                  |



Testing Data

1. Create a Room (POST /api/rooms)

```bash
{
  "name": "LT-101",
  "capacity": 50,
  "type": "lecture-hall",
  "building": "Main Campus"
}
```

Success Response (201):
```bash
{
  "success": true,
  "data": {
    "_id": "65a1b2c3d4e5f67890123456",
    "name": "LT-101",
    "capacity": 50,
    "type": "lecture-hall",
    "building": "Main Campus"
  }
}
```



2. Book a Room (PUT /api/rooms/:id/availability)

```bash
{
  "date": "2024-05-20",
  "startTime": "09:00",
  "endTime": "00:00",
  "userId": "6808f8328638e4c8aa9f863a"
}
```

Success Response (200):

```bash
{
  "success": true,
  "data": {
    "availability": [
      {
        "startTime": "2024-05-20T09:00:00.000Z",
        "endTime": "2024-05-20T11:00:00.000Z",
        "isBooked": true
      }
    ]
  }
}
```

## Testing Scenarios

| Test Case                     | Expected Result               |
|-------------------------------|-------------------------------|
| POST missing required field   | 400 Bad Request               |
| GET with no rooms             | 200, empty array              |
| PUT with invalid room ID      | 404 Not Found                 |
| PUT with overlapping booking  | 409 Conflict                  |
| POST duplicate room name      | 400 Conflict                  |
| GET with existing rooms       | 200 with rooms data           |
| PUT with valid availability   | 200 with updated availability |


# 🎓 Role-Based Authentication API (Student, Lecturer, Admin)

## 🚀 Features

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


###  API Endpoints

POST /api/auth/register

- Register a new user

```bash
{
  "username": "user@example.com",
  "password": "yourpassword",
  "role": "student" # role can either be student , lecture or admin
}
```

POST /api/auth/login

- Login user

```bash
{
  "username": "user@example.com",
  "password": "Yourpassword#1"
}
```

- expected response

```bash
{
    "_id": "6808f8ad8638e4c8aa9f863d",
    "username": "user@example.com",
    "role": "student",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY4MDhmOGFkODYzOGU0YzhhYTlmODYzZCIsInJvbGUiOiJzdHVkZW50IiwiaWF0IjoxNzQ1NDE5MjU3LCJleHAiOjE3NDU1MDU2NTd9.gqUlf7PbuCWXJdzZNdmAOEMOUP58_Li-DiJG4GL9xAI"
}
```

## How to Use the JWT Token

1. Use the Token in Protected Routes

- To access any protected endpoint, copy the token from the response and include it in the Authorization header of your next request.

-  Example with Postman

* Go to Headers

* Add:

* Key: Authorization

* Value: Bearer Token 

* paste the token on text field with a placeholder "Token"

The token expires after 1hour.