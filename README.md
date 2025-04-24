

---

# Smart Campus Portal API

The Smart Campus Portal API is a backend service for managing various aspects of a campus portal. This API supports functionalities such as user authentication, room bookings, timetable management, maintenance reporting, and more.

## Table of Contents
1. Running the Application
2. API Setup and Testing Guide
3. Room Management API
4. Role-Based Authentication API
5. Testing Scenarios

## Running the Application

### Step 1: Create a .env File
In the root directory of the project, create a `.env` file and add the following variables:

```bash
PORT=8000  # Replace with your preferred port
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

## Room Management API


### Summary of Authorization and API Endpoints

| Route                      | Method | Roles Allowed                     | Description                                  |
|----------------------------|--------|-----------------------------------|----------------------------------------------|
| `/rooms`                   | POST   | `admin`                           | Create a new room                            |
| `/rooms`                   | GET    | All authenticated users           | Get all rooms                                |
| `/rooms/:id/availability`  | PUT    | `student`, `lecture`              | Update room booking with validation          |
| `/rooms/available`         | GET    | All authenticated users           | Get available (not booked) rooms             |
| `/rooms/booked`            | GET    | All authenticated users           | Get currently/future booked rooms            |
| `/rooms/soon-available`    | GET    | All authenticated users           | Get rooms becoming available in <15 min      |
| `/rooms/my-bookings`       | GET    | `student`, `lecture`              | Get current user's bookings                  |

Example: `GET /rooms/available?startDate=2025-04-25T08:00:00&endDate=2025-04-25T10:00:00`

### Example Requests

1. **Create a Room (POST /api/rooms)**
    ```json
    {
      "name": "LT-101",
      "capacity": 50,
      "type": "lecture-hall",
      "building": "Main Campus"
    }
    ```
    Success Response (201):
    ```json
    {
      "success": true,
      "data": {
        "_id": "65a1b2c3d4e5f67890123456",
        "name": "LT-101",
        "capacity": 50,
        "type": "lecture-hall",  // type can be ['lecture-hall', 'lab', 'meeting-room']
        "building": "Main Campus"
      }
    }
    ```

2. **Book a Room (PUT /api/rooms/:id/availability)**
    ```json
    {
      "date": "2024-05-20",
      "startTime": "09:00",
      "endTime": "11:00"
    }
    ```
    Success Response (200):
    ```json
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
      "username": "user@example.com",
      "password": "yourpassword",
      "role": "student"  // role can be 'student', 'lecture', or 'admin'
    }
    ```

2. **Login user (POST /api/auth/login)**
    ```json
    {
      "username": "user@example.com",
      "password": "Yourpassword#1"  //  'Password must be at least 8 characters long and include one uppercase letter, one lowercase letter, one number, and one special character.',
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

---

Summary of added changes:

In controllers/roomController.js:
1. I added a new method getBookingsByUserId to list bookings for a given userId.

In routes/roomRoutes.js:
2. I also added a new GET route /bookings/:userId to list bookings for a specific user.

3. Created a new Maintenance model (models/Maintenance.js) to store maintenance issues.

4. Created a new maintenanceController.js with:
-POST /api/maintenance to submit an issue.
-GET /api/maintenance/:userId to check issue status for a user.

5. Created a new maintenanceRoutes.js to define the above routes.

6. Updated the server.js file to register the maintenance routes.

Import maintenanceRoutes and register with app.use('/api/maintenance', maintenanceRoutes)

