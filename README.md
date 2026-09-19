# ✈️ FlyTicket — Modern Airline Booking & Flight Management Platform

[![Nuxt 3](https://img.shields.io/badge/Frontend-Nuxt%203%20%2F%20Vue%203-00DC82.svg?logo=nuxtdotjs&logoColor=white)](https://nuxt.com/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-38B2AC.svg?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js-green.svg?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/API-Express.js-black.svg?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248.svg?logo=mongodb&logoColor=white)](https://www.mongodb.com/)

FlyTicket is a full-stack, enterprise-grade airline booking and flight operations platform. Engineered with **Nuxt 3, Express, and MongoDB**, it delivers a booking flow for passengers (interactive seat picking, PNR tracking, simulated checkout) paired with a flight administration and scheduling console featuring automated **runway traffic collision validation** and **Haversine geospatial flight duration enforcement**.

---

## ✨ Features

### 👤 Passenger Experience (Client Portal)
- **🔍 Smart Flight Search:** One-way and round-trip route discovery across 81 domestic cities with real-time seat availability checks.
- **💺 Interactive Visual Seat Map:** Real-time seat allocation indicating occupied, available, and premium cabin seats according to aircraft fuselage layout.
- **🎫 PNR Reservation Tracking:** Instant e-ticket verification and itinerary lookups using Passenger Name Record (PNR) codes and traveler surnames.
- **💳 Simulated Checkout:** Step-by-step passenger information, baggage add-ons, and payment settlement simulation.
- **🌐 Internationalization (i18n):** Multi-language UI support (English and Turkish).

### 🛠️ Airline Operations & Administration (`/admin`)
- **📊 Operations Dashboard:** Visual metrics tracking active routes, daily departures, and seat load factors.
- **📐 Haversine Distance & Duration Safeguard:** Employs the Haversine formula to compute great-circle distance between airport GPS coordinates, mathematically preventing unrealistic flight duration inputs:
  $$d = 2r \arcsin \left( \sqrt{\sin^2\left(\frac{\Delta \phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta \lambda}{2}\right)} \right)$$
- **🚦 Runway Traffic Conflict Prevention:** Automated validation blocking multiple scheduled departures or arrivals at the same airport within strict safety buffer windows.
- **📋 Fleet & Route Management:** Complete CRUD controls over flights, ticket classes, and pricing tiers.

---

## 🏗️ System Architecture

```
                 Nuxt 3 Frontend (Client & SSR)
                                │
                        RESTful JSON API
                                ▼
              Express.js Backend Service (:5000)
    ┌───────────────────────────┼───────────────────────────┐
    ▼                           ▼                           ▼
Flight Management           Booking & PNR            Safety Guard Engine
- Dynamic scheduling       - Seat allocation         - Haversine Distance
- Seat state updates       - Ticket issuance         - Runway Concurrency
    └───────────────────────────┬───────────────────────────┘
                                ▼
                    MongoDB Database (Mongoose)
```

---

## 🛠️ Technology Stack

| Domain | Technologies |
|---|---|
| **Frontend Framework** | Vue.js 3, Nuxt 3 (SSR & Hydration) |
| **Design System** | Tailwind CSS, Lucide Icons |
| **Backend Framework** | Node.js, Express.js |
| **Database & Modeling** | MongoDB, Mongoose ODM |
| **Security & Auth** | JSON Web Tokens (JWT), Bcrypt password hashing |
| **Utilities** | Haversine Formula, UUID PNR Generator, Nodemailer |

---

## 📂 Project Structure

```
FlyTicket/
├── flyticket-backend/       # Express.js REST API
│   ├── src/                 # Controllers, Mongoose models, and route endpoints
│   ├── seed.js              # Database initialization & simulation script
│   ├── server.js            # Express application bootstrap
│   └── package.json
├── flyticket-frontend/      # Nuxt 3 Client Application
│   ├── app/                 # Vue pages, components, layouts, and composables
│   ├── public/              # Static media assets
│   ├── nuxt.config.ts       # Nuxt configuration & modules
│   ├── tailwind.config.js   # Custom Tailwind design tokens
│   └── package.json
└── README.md                # Comprehensive documentation
```

---

## 🚀 Quickstart & Installation

### Prerequisites
- Node.js (v18 or higher)
- MongoDB instance running locally or via MongoDB Atlas

### 1. Backend Setup & Seed Data
```bash
cd flyticket-backend
npm install

# Seed the database with 81 cities, admin user, and 400+ simulated flights:
npm run seed

# Start development API server:
npm run dev
# Server running at http://localhost:5000
```

### 2. Frontend Setup
```bash
cd ../flyticket-frontend
npm install

# Start Nuxt development server:
npm run dev
# Web application available at http://localhost:3000
```

---

## 🔐 Administrative Access

Navigate to `http://localhost:3000/admin` to access the operations dashboard:
- **Email:** `admin@gmail.com`
- **Password:** `admin`

*(Seed credentials generated automatically by `npm run seed`. Replace credentials before any production deployment).*

---