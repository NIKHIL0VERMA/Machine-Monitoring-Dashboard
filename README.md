# Machine Monitoring Dashboard

Scitech Industries - SDE Intern Assessment project is a Machine Monitoring Dashboard built with a Next.js frontend, a NestJS backend, and a worker service for data updates.

## Screenshots

### Login Page

![Login Page](assets/login.png)

### Dashboard Page

![Dashboard Page](assets/dashboard.png)

### Live Temperature Trend

![Live Temperature Trend](assets/live-temp-trend.png)

### Monthly Energy Trend

![Monthly Energy Trend](assets/month-energy-trend.png)

## Table of Contents

- [Features](#features)
- [Setup](#setup)
- [Available Scripts](#available-scripts)
- [API Endpoints](#api-endpoints)
- [Frontend Pages](#frontend-pages)
- [Login Credentials](#login-credentials)
- [Worker Service](#worker-service)
- [License](#license)


## Features

### Frontend (Next.js)

- **Login Page**: User authentication.
- **Dashboard Page**: Displays machine data in a table with Machine Name, Status, Temperature, and Energy Consumption.
- **Machine Details Page**: Shows detailed information for a specific machine with a temperature trend chart.
- **Bonus: Auto-refresh**: On error frontend refresh every 10 seconds.
- **Bonus: Logout Functionality**.
- **Bonus: Real-time Graph Update**: Live graph update for machine data.
- **Bonus: Date Range Select**: Ability to see trend based following filters
  - Live
  - Past 24 hours
  - Past week
  - One month
- **Bonus: Energy Consumption Trend**: A chart displaying energy consumption over time.

### Backend (NestJS)

- **JWT-based Authentication**: Protected routes require a valid token.
- **API Endpoints**: For fetching and updating machine data.
- **Bonus: WebSocket support**: For real-time updates when temperature or enery consumption changes.
- **Bonus: Database (SQLite)**: To store machine data.

### Worker Service

- Periodically updates machine readings via the backend API.

## Setup

To set up and run the project locally, follow these steps:

1.  **Clone the repository:**

    ```bash
    git clone git@github.com:NIKHIL0VERMA/Machine-Monitoring-Dashboard.git
    cd Machine-Monitoring-Dashboard
    ```

2.  **Install Root Dependencies:**

    ```bash
    npm install
    ```

3.  **Install Sub-project Dependencies:**

    This will install dependencies for the `backend`, `frontend`, and `worker` services.

    ```bash
    npm run install-all
    ```

4.  **Environment Variables:**

    Both the backend and worker services require environment variables for configuration. Create a `.env` file in their respective root directories (e.g., `backend/.env` and `worker/.env`).

    ### `backend/.env`

    ```dotenv
    PORT=3001
    DATABASE_URL="file:./dev.db"
    FRONTEND_URL="http://localhost:3000"
    JWT_SECRET="YOUR_SUPER_SECRET_KEY"
    MACHINE_STATUS_CHECK_INTERVAL_MS=10000
    ```

    ### `worker/.env`

    ```dotenv
    ADMIN_EMAIL="admin@example.com"
    ADMIN_PASSWORD="password123"
    BASE_URL="http://localhost:3001"
    UPDATE_INTERVAL_TEMP_MS="5000"
    UPDATE_INTERVAL_ENERGY_MS="10000"
    NUM_MACHINES_TO_UPDATE="3"
    ```

    ### `frontend/.env`

    ```dotenv
    NEXT_PUBLIC_API_BASE_URL="http://localhost:3001"
    ```


5.  **Database Setup (Backend Only - if using SQLite):**

    Navigate to the `backend` directory and run Prisma migrations to set up the database. If you are using another database, configure it accordingly.

    ```bash
    cd backend
    npx prisma migrate dev --name init
    npx prisma generate
    cd ..
    ```

6.  **Run the applications:**

    First, start the backend and frontend services:

    ```bash
    npm run start
    ```

    Once the backend is running, in a *separate terminal*, start the worker service:

    ```bash
    npm run start-worker
    ```

## Available Scripts

These scripts can be run from the root directory of the project.

- `npm run install-all`: Installs dependencies for all sub-projects (backend, frontend, worker).
- `npm run start-backend`: Starts the NestJS backend server.
- `npm run start-frontend`: Starts the Next.js frontend development server.
- `npm run start-worker`: Starts the worker service.
- `npm run start`: Concurrently starts the backend, and frontend.
- `npm run test-backend`: Runs tests for the backend.
- `npm run test-frontend`: Runs tests for the frontend.
- `npm run test-all`: Runs all backend and frontend tests.

## API Endpoints

All backend API endpoints are prefixed with `/api`.

- `POST /login`: Authenticates a user and returns a JWT token.
  - **Body**: `{ "email": "string", "password": "string" }`
- `GET /machines`: Returns a list of all machines.
- `GET /machines/:id`: Returns details for a specific machine.
- `POST /machines/:id/update`: Updates machine readings.
  - **Body**: `{ "temperature": "number", "energyConsumption": "number", "status": "string" }`

## Frontend Pages

- `/`: Login Page
- `/dashboard`: Dashboard with machine data table
- `/machine/[id]`: Machine Details Page

## Login Credentials

- **Email**: `admin@example.com`
- **Password**: `password123`

## Worker Service

The worker service (`worker/worker.ts`) is responsible for sending periodic updates to the backend API to simulate changing machine data. Its behavior is configured via the environment variables defined in `worker/.env`.

## License

© 2025 Nikhil Verma. All rights reserved.  
This code is submitted for evaluation purposes only. Do not use, copy, or distribute without explicit permission.
