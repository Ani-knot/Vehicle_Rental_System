# Vehicle Rental System API

A backend REST API for a simple vehicle rental platform.  
The system supports secure user authentication, role-based authorization and full CRUD(Create, Read, Update & Delete) operations for users, vehicles and bookings.

---

## 1. Project Name & Live URL

- **Project Name:** Vehicle Rental System
- **Live URL:** https://vehicle-rental-system-drab-nine.vercel.app
- **GitHub:** https://github.com/Ani-knot/Vehicle_Rental_System

---

## 2. Features & Technology Stack

### 2.1 Features

#### Authentication & Authorization

- User registration and login with JWT

#### User Management

- Admin can retrieve all users
- Admin or the user himself can update profile data
- Admin can delete a user if that user has no active bookings

#### Vehicle Management

- Admin can create, update and delete vehicles
- Anyone can view all vehicles and individual vehicle details
- A vehicle with active bookings cannot be deleted

#### Booking Management

- Customer/Admin can create bookings.
- Automatic total price calculation from date range and daily rent price.
- Customer can cancel own booking (only before `rent_start_date`).
- Admin can mark bookings as returned.
- Active bookings are auto-marked as returned when `rent_end_date` has passed.

---

### 2.2 Technology Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL

- **Authentication & Security:**
  - **bcryptjs** – hash user passwords before saving to database
  - **jsonwebtoken** – to create and verify JWT tokens for login

- **Database & Configuration Helpers:**
  - **pg** – run queries on PostgreSQL
  - **dotenv** – loads values from `.env` file

---

## 3. Setup & Usage Instructions

### 3.1 Prerequisites

- Installed **Node.js**
- Package manager: **npm**
- **PostgreSQL** database

---

### 3.2 Project Structure

```bash
src/
  app.ts
  server.ts

  config/
    db.ts
    index.ts

  middleware/
    auth.ts
    verify.ts

  modules/
    auth/
      auth.constant.ts
      auth.routes.ts
      auth.controller.ts
      auth.service.ts

    user/
      user.routes.ts
      user.controller.ts
      user.service.ts

    vehicles/
      vehicles.routes.ts
      vehicles.controller.ts
      vehicles.service.ts

    bookings/
      bookings.routes.ts
      bookings.controller.ts
      bookings.service.ts

  types/
    index.d.ts
```

### 3.2 Run the Project

```bash
npm run dev
```
