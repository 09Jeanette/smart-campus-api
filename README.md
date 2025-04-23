# Smart Campus Portal API

The Smart Campus Portal API is a backend service for managing various aspects of a campus portal. This API supports functionalities such as user authentication, room bookings, timetable management, maintenance reporting, and more.

## Running the Application

### Step 1: Create a .env File
In the root directory of the project, create a `.env` file and add the following variables:

```bash
PORT=8000  # Replace with your preferred port
MONGO_URI=mongodb+srv://smart-campus:OMf8iQZhWK4rzNex@cluster0.ihmuvgc.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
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

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/api/rooms` | POST | Create new room | ❌ |
| `/api/rooms` | GET | List all rooms | ❌ |
| `/api/rooms/:id/availability` | PUT | Update availability | ❌ |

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

2. List All Rooms (GET /api/rooms)

3. Book a Room (PUT /api/rooms/:id/availability)

```bash
{
  "startTime": "2024-05-20T09:00:00Z",
  "endTime": "2024-05-20T11:00:00Z",
  "userId": "65a1b2c3d4e5f67890123459"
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