# ReCircle Web Frontend — Enterprise Platform Guide

[![React](https://img.shields.io/badge/React-19.0%2B-61DAFB.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0%2B-3178C6.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.2%2B-646CFF.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.3%2B-38B2AC.svg)](https://tailwindcss.com/)
[![TanStack Query](https://img.shields.io/badge/TanStack_Query-5.101%2B-FF4154.svg)](https://tanstack.com/query)
[![Zustand](https://img.shields.io/badge/Zustand-5.0%2B-764ABC.svg)](https://zustand-demo.pmnd.rs/)

An enterprise-grade, responsive single-page web application (SPA) powering **ReCircle** — an AI-assisted smart waste collection, recycling logistics, live GPS telemetry, processing tracking, and tokenized reward platform.

Built with React 19, TypeScript, Vite, Tailwind CSS, TanStack React Query, Zustand state management, Recharts data visualization, MapLibre GL, and WebSockets.

---

## 📋 Table of Contents

1. [System Architecture & Design Principles](#1-system-architecture--design-principles)
2. [Technology Stack](#2-technology-stack)
3. [Directory Topology](#3-directory-topology)
4. [Routing & Role-Based Security](#4-routing--role-based-security)
5. [Real-Time Telemetry & WebSockets](#5-real-time-telemetry--websockets)
6. [API Service Layer & Data Synchronization](#6-api-service-layer--data-synchronization)
7. [Local Development & Environment Setup](#7-local-development--environment-setup)
8. [Production Build & Quality Assurance](#8-production-build--quality-assurance)

---

## 1. System Architecture & Design Principles

- **Pure Database Truth (Zero Dummy Data)**: Serves 100% real API data from the ReCircle FastAPI backend, using the website host on port 8000 by default. All hardcoded mock statistics, placeholder business records, and static fallbacks have been completely removed.
- **Role-Grounded Workflows**: Dedicated dashboard views and semantic routes tailored for **Recyclers** (`user`), **Recycling Factories** (`factory`), and Platform Supervisors (`admin`).
- **Real-Time Telemetry**: Integrated WebSocket streaming for continuous driver GPS tracking (`/ws/tracking/{pickup_id}`), live notifications (`/ws/notifications`), and direct in-app pickup chat (`/ws/chat/{pickup_id}`).
- **Asynchronous State Caching**: TanStack Query handles background data fetching, cache invalidation, and optimistic UI updates.

---

## 2. Technology Stack

| Component | Library / Framework | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Framework** | React | `19.2.8` | Component-based UI library |
| **Language** | TypeScript | `6.0.2` | Strict type safety and schema contracts |
| **Bundler** | Vite | `8.2.0` | Ultra-fast HMR dev server & production bundler |
| **Styling** | Tailwind CSS | `4.3.3` | Utility-first responsive design framework |
| **State Management**| Zustand | `5.0.14` | Lightweight global store (auth, theme, navigation) |
| **Data Fetching** | TanStack Query | `5.101.4` | Asynchronous cache management & polling |
| **Charts & Graphs** | Recharts | `3.8.0` | Industrial analytics, area charts & category share donuts |
| **Interactive Maps**| MapLibre GL | `6.1.0` | Live eco-fleet tracking & geospatial factory maps |
| **HTTP Client** | Axios | `1.19.0` | REST API interceptors & JWT bearer handling |
| **Notifications** | React Hot Toast | `2.6.0` | Real-time toast notifications |

---

## 3. Directory Topology

```text
web/
├── src/
│   ├── api/                      # Centralized API service methods (`index.ts`)
│   ├── assets/                   # Static branding & graphics
│   ├── components/               # Reusable UI component library
│   │   ├── admin/                # Platform management widgets
│   │   ├── common/               # Layout primitives, error boundaries & headers
│   │   ├── dashboard/            # Recycler dashboard KPI grids, analytics & transaction tables
│   │   ├── factory/              # Factory command center, pipeline & stats
│   │   ├── tracking/             # Live tracking map & GPS driver telemetry
│   │   └── ui/                   # Primitive design system components (buttons, badges, cards, dialogs)
│   ├── config/                   # Global application environment configurations
│   ├── hooks/                    # Custom React query & mutation hooks
│   ├── layouts/                  # AppLayout, AuthLayout, AdminLayout wrapper templates
│   ├── pages/                    # Application route pages
│   │   ├── admin/                # Super Admin management views
│   │   ├── auth/                 # Login, Register, Forgot/Reset Password, OTP pages
│   │   ├── driver/               # Mobile driver live GPS broadcast portal
│   │   ├── factory/              # Factory overview, marketplace, pickups & processing
│   │   └── user/                 # Recycler dashboard, listings, rewards, wallet & profile
│   ├── routes/                   # Router definitions, ProtectedRoute & RoleRoute guards
│   ├── services/                 # Axios client instance with JWT auto-refresh interceptors
│   ├── store/                    # Zustand stores (Auth, Theme, Navigation)
│   ├── styles/                   # Design system tokens & CSS animations
│   └── types/                    # TypeScript interfaces matching backend models
├── index.html                    # Single-Page Application HTML shell
├── package.json                  # Frontend dependencies and scripts
└── vite.config.ts                # Vite bundler configuration
```

---

## 4. Routing & Role-Based Security

ReCircle enforces security using client-side route guards (`web/src/routes/`):

- **`PublicRoute`**: Accessible to all visitors (Landing, Platform Overview, Features, Sustainability Impact, Privacy Policy).
- **`GuestRoute`**: Restricts authenticated users from re-accessing login/registration screens.
- **`ProtectedRoute`**: Requires a valid JWT access token; redirects unauthenticated visitors to `/auth/sign-in`.
- **`RoleRoute`**: Enforces strict role-based authorization:
  - `/app/*`: Recycler (`user`) & Admin workflows.
  - `/factory/*`: Recycling Facility (`factory`) & Admin workflows.
  - `/admin/*`: Super Admin (`admin`) portal.

---

## 5. Real-Time Telemetry & WebSockets

The web application connects to the backend WebSocket server via custom hooks (`useTracking.ts`, `useWebSocket.ts`):

- **Live Driver GPS Stream**: `ws://<server>/ws/tracking/{pickup_id}`
  - Recyclers view truck coordinates, speed, and heading update live on MapLibre GL maps.
  - Drivers broadcast real-time device GPS coordinates via `/driver/broadcast/{pickup_id}`.
- **Notifications Channel**: `ws://<server>/ws/notifications`
  - Real-time pop-up alerts for pickup scheduling, status updates, and point credits.
- **In-App Pickup Chat**: `ws://<server>/ws/chat/{pickup_id}`
  - Real-time text messaging between recyclers and collection drivers.

---

## 6. API Service Layer & Data Synchronization

All HTTP requests pass through `apiClient.ts` which automatically:
- Attaches the JWT Bearer token from `localStorage`.
- Handles `401 Unauthorized` responses by attempting automatic token refresh via `/auth/refresh-token`.
- Dispatches global logout events if token refresh fails.

---

## 7. Local Development & Environment Setup

### Prerequisites
- Node.js 18+
- npm 9+

### Setup Instructions

1. **Navigate to the web directory**:
   ```bash
   cd web
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy `.env.example` to `.env`:
   ```env
   VITE_MAPTILER_API_KEY=your-maptiler-api-key
   ```
   The API defaults to the same hostname as the website on port 8000. If your backend is on a different host, set `VITE_API_BASE_URL` to `http://<server-ip>:8000/api/v1` and `VITE_WS_BASE_URL` to `ws://<server-ip>:8000/ws`.

4. **Start Development Server**:
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:5173`.

   To test from a phone on the same Wi-Fi, start Vite with `npm run dev -- --host 0.0.0.0`, then open `http://<computer-lan-ip>:5173` on the phone. Start the backend on the computer and allow ports 5173 and 8000 through its firewall.

---

## 8. Production Build & Quality Assurance

To compile the application for production deployment:

```bash
# Type check and build distribution bundle
npm run build

# Preview production build locally
npm run preview
```

The output bundle is generated in the `dist/` directory, ready for deployment on Nginx, Vercel, or AWS CloudFront.

---

*ReCircle Web Architecture Team &copy; 2026. All Rights Reserved.*
