# Smart Campus Portal API

The Smart Campus Portal API is a backend service for managing various aspects of a campus portal. This API supports functionalities such as user authentication, room bookings, timetable management, maintenance reporting, and more.

## Running the Application

### Step 1: Create a .env File
In the root directory of the project, create a `.env` file and add the following variables:

```bash
PORT=8000  # Replace with your preferred port
MONGO_URI=mongodb+srv://jeanettekgabe:iUMN1P9YwBHzRDCE@cluster0.sstzuq0.mongodb.net/smartCampus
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
