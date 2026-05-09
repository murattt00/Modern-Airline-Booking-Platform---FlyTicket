# ✈️ FlyTicket - Modern Airline Booking Platform

FlyTicket is a comprehensive, full-stack airline reservation and management web application. It provides a seamless experience for passengers to search for flights, select seats, and book tickets, while offering airline administrators a robust dashboard to manage flight schedules and monitor overall system operations.

## ✨ Key Features

### For Passengers (Customer Facing)

- **Smart Flight Search:** Find flights by origin, destination, and date (supports both one-way and round-trip modes).
- **Interactive Seat Selection:** Visual seat map for picking available seats according to aircraft layout.
- **Multilingual Support:** Fully localized (i18n integration) in English and Turkish.
- **Ticket Management (PNR):** Look up e-tickets and detailed flight summaries easily using PNR codes and surnames.
- **Simulated Payment Checkout:** Streamlined billing step processing standard passenger details.
- **Responsive Design:** Mobile-friendly, modern UI built with Tailwind CSS.

### For Administrators

- **Secured Admin Dashboard:** Protected portal for authorized personnel.
- **Advanced Flight Management:** Create, update, and delete flight records.
- **Strict Scheduling Validation:** Automated safeguards that prevent impossible or overlapping schedules:
  - Haversine formula calculates actual distance to enforce logical minimum/maximum flight durations.
  - Airport runway traffic checks (blocks multiple take-offs/landings strictly within tight minute windows).
- **Booking Overviews:** Real-time visibility of passenger and seat capacities.

## 🛠️ Technology Stack

**Frontend:**

- Vue.js 3
- Nuxt 3 (SSR & Routing)
- Tailwind CSS

**Backend:**

- Node.js
- Express.js
- MongoDB (with Mongoose modeling)

## 🚀 Installation & Setup

### Prerequisites

- Node.js (v18 or higher recommended)
- MongoDB (Running locally or hosted via MongoDB Atlas)

### 1. Backend Setup

Open a terminal, navigate to the backend directory, and install dependencies:

```bash
cd flyticket-backend
npm install
```

Ensure your MongoDB instance is running. Create a `.env` file in `flyticket-backend` if required (or configure within `db.js`), typically containing:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/flyticket
```

**Database Initialization (Important):**
Before starting the server, populate the database with cities, an admin user, and automatically generated flights for testing:

```bash
npm run seed
```

_(Note: This command safely clears old data, injects 81 Turkish cities, creates the admin account, and schedules 400+ simulated flights for June 2026)._

Start the backend server:

```bash
npm run dev
# or: npm start
# The backend should be running on http://localhost:5000
```

### 2. Frontend Setup

Open a new terminal window, navigate to the frontend directory, and install dependencies:

```bash
cd flyticket-frontend
npm install
```

Start the Nuxt development server:

```bash
npm run dev
```

Once compiled, the application will be available at `http://localhost:3000`.

## 🔐 Admin Access

To access the administrative dashboard, navigate to the `/admin` route or access it via the login prompt using your registered admin credentials.

**Default Testing Credentials:**

- **Username:** `admin@gmail.com`
- **Password:** `admin`

_(These credentials are automatically created when you run the `npm run seed` command as instructed in the Backend Setup)._

_(Ensure default test accounts are deleted or updated securely before any production deployment)._
