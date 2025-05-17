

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

## 📘 User Model - Backend (Mongoose Schema)

This `User` model defines how user data is stored and validated in MongoDB using Mongoose. It includes logic for secure password handling, role-based email generation, and input validation.

---

## 📦 Fields Defined in the Schema

| Field           | Type    | Required | Unique | Description                                                                 |
|----------------|---------|----------|--------|-----------------------------------------------------------------------------|
| `name`         | String  | ✅       | ❌     | User’s first name. Trimmed to remove extra spaces.                         |
| `surname`      | String  | ✅       | ❌     | User’s last name. Also trimmed.                                            |
| `studentNumber`| String  | ❌       | ✅     | Used by students. Optional, but must be unique if provided.                |
| `staffNumber`  | String  | ❌       | ✅     | Used by lecturers. Optional, but must be unique if provided.               |
| `email`        | String  | ⚠️ (Auto) | ✅     | Validated for format. Auto-generated if not manually set.                  |
| `password`     | String  | ✅       | ❌     | Must be strong. Will be hashed before saving.                              |
| `role`         | String  | ❌       | ❌     | Defaults to `'student'`. Options: `'student'`, `'lecturer'`, `'admin'`.   |

---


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
- ✅ Student email auto-generated as: 219123456@tut4life.ac.za
- ✅ Lecturer email auto-generated as: j.doe@tut.ac.za
- ✅ Admin email auto-generated as: a.user@admin.tut.ac.z

2. **Login user (POST /api/auth/login)**
```json
    {
     "username": "219123456", // can also use staffNumber or generated email
     "password": "StrongP@ssword1"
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

## 🏫 Room Model - Backend (Mongoose Schema)

This schema defines how room data is stored in MongoDB. Each room has attributes such as name, capacity, type, building, and availability. It also allows storing images (optionally in base64) and associated equipment.

---

## 🧩 Fields Defined in the Schema

| Field           | Type        | Required | Unique | Description                                                                 |
|----------------|-------------|----------|--------|-----------------------------------------------------------------------------|
| `name`         | String      | ✅       | ✅     | The room's name (e.g., "Lab A1"). Must be unique.                          |
| `capacity`     | Number      | ✅       | ❌     | Minimum of 1. Number of people the room can hold.                          |
| `type`         | String      | ❌       | ❌     | Room type. One of: `'lecture-hall'`, `'lab'`, `'meeting-room'`. `'study-room'`Default: `'lecture-hall'`. |
| `building`     | String      | ✅       | ❌     | Name or code of the building the room is in.                               |
| `isAvailable`  | Boolean     | ❌       | ❌     | Whether the room is currently available. Default: `true`.                 |
| `availableFrom`| Date        | ❌       | ❌     | Optional start date of room availability.                                  |
| `availableUntil`| Date       | ❌       | ❌     | Optional end date of room availability.                                    |
| `imageUrl`     | String (URL or base64) | ❌ | ❌ | Optional. Can be a URL **or base64-encoded image** string.                |
| `equipment`    | Array of Strings | ❌  |

## 🖼 Image Handling (Important for Frontend)
- The `imageUrl` field can store either:
- A **base64-encoded string** if images are uploaded directly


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
| PUT    | `/api/rooms/:room_id*` | Update the room info           | Admin only    |
| DELETE    | `/api/rooms/:id` |Delete a room              | Admin only    |

- Bookings
# 🗓️ Booking Model - Backend (Mongoose Schema)

This model represents a room booking in the system. Each booking connects a user (must be a **lecturer** and **student**) to a room for a specific time range with a purpose.

---

## 🧾 Schema Fields Overview

| Field       | Type             | Required | Description                                                                 |
|-------------|------------------|----------|-----------------------------------------------------------------------------|
| `room`      | ObjectId (Room)  | ✅       | Reference to the room being booked. Must exist in the `Room` collection.   |
| `user`      | ObjectId (User)  | ✅       | Reference to the user making the booking. **Must be a lecturer.**          |
| `startTime` | Date             | ✅       | Start date and time of the booking.                                        |
| `endTime`   | Date             | ✅       | End date and time of the booking.                                          |
| `status`    | String           | ❌       | Booking status: `'active'`, `'completed'`, or `'cancelled'`. Default: `'active'`. |
| `purpose`   | String           | ✅       | Reason for booking the room (e.g., "Practical class", "Staff meeting").    |
| `createdAt` | Date             | Auto     | Timestamp when the booking was created.                                    |
| `updatedAt` | Date             | Auto     | Timestamp when the booking was last updated.                               |

---

## 🧑‍🏫 Role Restriction: **Only  Students Can Book**

> ✅ On the frontend, **ensure the logged-in user has a role of `student` before allowing room booking**.  
You can enforce this via role-based logic when displaying the booking form or sending requests.

* Create Booking
**POST /api/bookings/room/:roomId**

Request Body:

```json
{
  "startTime": "2025-11-15T09:00:00Z",
  "endTime": "2025-11-15T11:00:00Z",
  "purpose": "Studying",
  "description": "Introduction to Programming"
}
```
### Frontend Validation:
- On the frontend, the following validation checks are performed before a booking can be created:

- Check if the start time and end time are valid future dates.

- Ensure that the start time is not in the past.

- Ensure that the end time is not before the start time.

- Ensure that the end time is not in the past.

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




---

# 🧪 Modules


## 📋 API Endpoints Table

| Method | Endpoint         | Access           | Description                            |
|--------|------------------|------------------|----------------------------------------|
| POST   | `/create`        | Admin only       | Create a new module                    |
| DELETE | `/:moduleId`     | Admin only       | Delete a module by ID                  |
| POST   | `/register`      | Authenticated    | Register user to a module              |
| POST   | `/add/content`   | Lecturer only    | Add content to a module                |
| GET    | `/view`          | Authenticated    | View modules user is registered for    |
| GET    | `/all-modules`          | Authenticated    | View all modules added by admin    |

---

### ✅ Create a Module (Admin only)

**POST** `/api/modules/create`

```json
{
  "moduleName": "Web Technologies",
  "description": "Learn HTML, CSS, JavaScript, and backend concepts.",
  "subjectCode": "WEB202"
}
```
###  ✅ Register a Module (Student/Lecturer)

**POST** `/api/modules/register`

```json
{
  "moduleId": "681330a8f8b785b5501c2776"
}
```

### ✅ Add Content to a Module (Lecturer only)
**POST** `/api/modules/add/content`

```json
{
  "moduleId": "665209dc24141e713af5186f",
  "title": "Introduction to HTML",
  "body": "This lesson covers the basics of HTML structure and tags."
}
```

### ✅ View Registered Modules
**GET**  `/api/modules/view`

### ✅ View All Modules
**GET** `/api/modules/all-modules`

### ❌ Delete a Module (Admin only)
**DELETE** `/api/modules/665209dc24141e713af5186f`

###  Edit Module
**PUT** `/api/modules/edit/moduleId`

### 📋 Module Schema Table

| Field                   | Type                             | Required | Description                                                        |
|-------------------------|----------------------------------|----------|--------------------------------------------------------------------|
| `moduleName`            | `String`                         | ✅       | Name of the module (e.g., "Web Development")                       |
| `description`           | `String`                         | ✅       | A brief summary of what the module covers                          |
| `subjectCode`           | `String` (unique)                | ✅       | Unique subject code (e.g., "WD101")                                |
| `createdBy`             | `ObjectId` (ref: User)           | ✅       | ID of the admin/lecturer who created the module                    |
| `createdByRole`         | `String` ('admin' or 'lecturer') | ✅       | Role of the creator (admin or lecturer)                            |
| `registeredUsers`       | `Array of ObjectId` (User)       | ❌       | List of users registered to the module                             |
| `content`               | `Array` of objects               | ❌       | Content added to the module                                        |
| `content.title`         | `String`                         | ❌       | Title of the content                                               |
| `content.body`          | `String`                         | ❌       | Body of the content                                                |
| `content.createdBy`     | `ObjectId` (ref: User)           | ❌       | ID of the lecturer who added the content                           |
| `content.createdByRole` | `String` ('lecturer')            | ❌       | Role of the user adding content (must be 'lecturer')               |
| `image`                 | `String`                         | ❌       | Optional image URL or path                                         |
| `createdAt`, `updatedAt`| `Date`                           | ✅       | Timestamps managed automatically by Mongoose                       |


## 🧭 Frontend Responsibilities

### 👑 Admin
- Create a module (`moduleName`, `description`, `subjectCode`)
- Delete a module
- View all created modules

### 👨‍🏫 Lecturer
- Register for a module using `subjectCode`
- View modules they are registered in
- Add content (`title`, `body`) to modules
- View content inside their modules

### 🎓 Student
- Register for a module using `subjectCode`
- View modules they are registered in
- View learning content posted by lecturers

### 🔐 Auth
- All routes require token in `Authorization: Bearer <token>` header
- Handle unauthorized and forbidden requests gracefully
- Display timestamps and user-friendly error messages on UI


# 🛠 Maintenance API

This API allows **students** and **lecturers** to report maintenance issues. Only **admins** can update the status of reported issues. Authentication and role-based authorization are enforced via JWT.

---

## 📌 Features

- Submit a maintenance issue (students/lecturers)
- View maintenance issues by logged-in user
- Admin can update the status of any issue and view all issues
- JWT-based authentication
- Role-based access control

---

## 👥 User Roles

| Role     | Submit Issues | View Own Issues | Update Status |
|----------|----------------|------------------|----------------|
| Student  | ✅             | ✅              | ❌             |
| Lecturer | ✅             | ✅              | ❌             |
| Admin    | ❌             | ✅              | ✅             |

---

## 🧾 Models

| Field Name   | Type                | Required | Description |
|--------------|---------------------|----------|-------------|
| `_id`        | ObjectId             | ✅       | Auto-generated by MongoDB |
| `userId`     | ObjectId (ref: User) | ✅       | Refers to the user (student/lecturer) who reported the issue |
| `issue`      | String               | ✅       | Description of the maintenance issue |
| `status`     | String               | ❌       | Enum: `pending`, `in progress`, `resolved` <br> Default: `pending` |
| `createdAt`  | Date                 | ✅       | Automatically set when the issue is created |
| `updatedAt`  | Date                 | ✅       | Automatically updated whenever the issue is modified |

### ✅ Submit an issue
**POST**  `/api/maintenance/submit`

```json
{ "roomName": "Study Room B2", "issue": "Lights not working" }
```

### ✅ View user issue
**GET**  `/api/maintenance/my-issues`

### ✅ View user issue
**GET**  `/api/maintenance/all`

### ✅ View all issues
**PUT**  `/api/maintenance/status/:id`

```json
 {
    "_id": "665b2aa299df1a0012456790",
    "status": "in progress"
  }
```

# 📚 Appointment Booking Feature

This feature allows **students** to book appointments, **lecturers** to respond (accept/decline), and **both parties** to receive notifications accordingly.

---

## 🔧 Models Used

### 🔸 Appointment Model

| Field     | Type                   | Required | Description                         |
|-----------|------------------------|----------|-------------------------------------|
| student   | ObjectId (ref: User)   | ✅        | Student who booked the appointment |
| lecturer  | ObjectId (ref: User)   | ✅        | Lecturer receiving the appointment |
| module    | ObjectId (ref: Module) | ✅        | Module related to the appointment  |
| date      | Date                   | ✅        | Scheduled date/time                |
| status    | String (pending, accepted, declined) | ❌ | Default is `pending`              |
| createdAt | Date                   | ❌        | Auto timestamp                     |

---

### 🔸 Notification Model

| Field     | Type                 | Required | Description                       |
|-----------|----------------------|----------|-----------------------------------|
| user      | ObjectId (ref: User) | ✅        | User receiving the notification   |
| content   | String               | ✅        | Text of the notification          |
| read      | Boolean              | ❌        | Whether the notification is read |
| createdAt | Date                 | ❌        | Auto timestamp                   |

---

## 🚀 API Endpoints

### ✅ `POST api/appointments/book` (Student)
- **Role**: Student  
- **Description**: Book an appointment with a lecturer  
- **Auth**: Required


```json
{
  "lecturerEmail": "s.point@tut.ac.za",
  "moduleId": "68195b0b5190923040b629e9",
  "date": "2025-05-19T13:00:00.000Z"
}
```

---

### ✅ `POST api/appointments/respond` (Lecturer)
- **Role**: Lecturer  
- **Description**: Accept or decline an appointment  
- **Auth**: Required

```json
{
  "appointmentId": "6648f1e2c12345001a123abc",
  "status": "accepted"
}
```

---

### ✅ `GET api/appointments/myAppointments` (Students)
- **Role**: Student  
- **Description**: View your appointments  
- **Auth**: Required

---

### ✅ `GET api/appointments/lecturer/appointments` (Lecturer)
- **Role**: Student  
- **Description**: View your appointments  
- **Auth**: Required

---


## 📥 Sample Notification Texts

- `"Student Jeanette has booked an appointment for module CS101 on 2025-05-08."`
- `"Your appointment with Dr. Mokoena for module CS101 has been accepted."`



# Smart Campus Notification System

This is a backend API for the notification system, where users can receive notifications about various events. It includes functionality for sending, retrieving, and marking notifications as read.

## Features
- **Send Notifications**: Notifications can be sent to a user or all users registered in a specific module.
- **Get Notifications**: Retrieve notifications for a specific user, optionally filtered by module.
- **Mark Notifications as Read**: Mark individual notifications as read.
- **Edit Notifications**: Update the content of a notification.

## Endpoints

### 1. Send Notification (Lecturer , Admin)

**POST** `api/notifications/sendNotification` 

#### Request Body:
```json
{
  "content": "Your notification content here",
  "module": "moduleId"
}
```
### 2. Get Notifications (Students,Lectures)
**GET** `api/notifications/getNotifications`
**GET** `api/notifications/all  (Get all notifications)`

Query Parameters:
module: The ID of the module (optional).

### 3. Mark Notification as Read (Students,Lectures)
**PATCH** `api/notifications/markAsRead/:id`

URL Parameters:
id: The ID of the notification to mark as read.

### 4. Edit Notification  (Lecturer , Admin)
**PUT** `api/notifications/updateNotification`

```json
{
  "notificationId": "notificationId",
  "newContent": "Updated notification content here"
}
```


# Smart Campus API - Timetable Feature

This section of the Smart Campus API provides functionality for managing timetables. Admins can create timetables for modules, while lecturers and students can retrieve their timetables.


## Routes

### POST /api/timetables/create

**Purpose**: Admin can create timetables for modules, including the assigned lecturers and students.

**Authentication**:

**Request Body**:

```json
{
  "moduleId": "moduleId123",
  "day": "Monday",
  "time": "10:00 AM",
  "locationId": "roomId123",
  "lecturers": ["lecturerId1", "lecturerId2"],
  "students": ["studentId1", "studentId2", "studentId3"]
}
```




# 📅 Timetable Management API

This module handles the creation, updating, deletion, and viewing of academic timetables for modules. It enforces strict validation including session times, room name requirements, and minimum weekly session rules.

---

## 🧩 Timetable Model Schema

### 🗓️ `Timetable`

| Field      | Type                       | Description                              | Required |
|------------|----------------------------|------------------------------------------|----------|
| module     | ObjectId (ref: Module)     | The module the timetable belongs to      | ✅ Yes    |
| sessions   | Array of `Session`         | The list of class sessions               | ✅ Yes    |
| createdBy  | ObjectId (ref: User)       | The user (admin) who created the timetable | ✅ Yes |
| createdAt  | Date                       | Timestamp of when the timetable was created | ❌ No (default: now) |

> **Validation Rules:**
> - Minimum of **2 sessions** per timetable
> - Sessions must be on **at least 2 different days**

---

### 🕒 `Session` (Subdocument)

| Field     | Type   | Description                                      | Constraints                         | Required |
|-----------|--------|--------------------------------------------------|-------------------------------------|----------|
| day       | String | Day of the week                                  | One of: Monday–Saturday             | ✅ Yes    |
| startTime | String | Start time of session                            | 24-hour format `HH:mm`              | ✅ Yes    |
| endTime   | String | End time of session                              | Must be after `startTime` & ≤ 3 hrs | ✅ Yes    |
| roomName  | String | Room where the session is held                   | Any string                          | ✅ Yes    |

> **Validation Rules for Sessions:**
> - Time format must be `HH:mm` (e.g. `09:00`)
> - Duration must be **greater than 0 and up to 3 hours**
> - End time must be **after** start time

---

## 🚦 Routes

### 🔐 Admin-Only

| Method | Endpoint                                  | Description                      |
|--------|-------------------------------------------|----------------------------------|
| POST   | `/api/timetables/modules/:moduleId`        | Create a new timetable           |
| PUT    | `/api/timetables/:timetableId`             | Update a timetable               |
| DELETE | `/api/timetables/:timetableId`   | Delete a timetable               |

### ✅ Authenticated Users

| Method | Endpoint                                  | Description                           |
|--------|-------------------------------------------|---------------------------------------|
| GET    | `/api/timetables/modules/:moduleId`        | Get a timetable for a module          |
| GET    | `/api/timetables/myTimetable`              | Get the current user's timetable      |

---

## 🧪 Sample Payload for Creating a Timetable

```json
{
  "sessions": [
    {
      "day": "Monday",
      "startTime": "09:00",
      "endTime": "11:00",
      "roomName": "Lab 1"
    },
    {
      "day": "Wednesday",
      "startTime": "13:00",
      "endTime": "15:00",
      "roomName": "Room 101"
    }
  ]
}
```

## 📊 Admin Statistics Endpoint

This endpoint provides administrative statistics such as totals and metrics for system data (e.g. number of users, modules, timetables, etc.).

---

### 🔐 Route

| Method | Endpoint        | Description                    | Access        |
|--------|------------------|--------------------------------|----------------|
| GET    | `/api/admin/stats` | Retrieve system statistics     | Admin only     |

---

### 🔒 Middleware

- `protect` — Ensures the request is made by an authenticated user (JWT token required)
- `authorize('admin')` — Restricts access to admin users only

---

### 📥 Example Request


GET /api/admin/stats
Authorization: Bearer <token>



---

### 📋 CRUD Table

| **Method** | **Endpoint**              | **Description**                                      | **Access**         | **Request Body / Params**                               |
|------------|---------------------------|------------------------------------------------------|--------------------|----------------------------------------------------------|
| `GET`      | `/api/users/me`           | Get the currently authenticated user's account info  | Authenticated User | Token (in header)                                        |
| `PUT`      | `/api/users/edit/:id`     | Edit a user account       | User / Admin       | `{ "name": "John", "surname": "Doe" }`                   |
| `DELETE`   | `/api/users/delete/:id`   | Delete a user account      | User / Admin       | —                                                        |
| `PATCH`    | `/api/users/status/:id`   | Activate or deactivate an account                    | User (own) / Admin | `{ "status": "active" }` or `{ "status": "inactive" }`   |
| `GET`      | `/api/users/all`          | Get a list of all accounts                           | Admin only         | —                                                        |
