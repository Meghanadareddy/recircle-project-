# ReCircle Backend — Enterprise Platform Engineering Guide

[![Python](https://img.shields.io/badge/Python-3.13%2B-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115%2B-009688.svg)](https://fastapi.tiangolo.com/)
[![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-2.0%2B-red.svg)](https://www.sqlalchemy.org/)
[![MySQL](https://img.shields.io/badge/MySQL-8.4-4479A1.svg)](https://www.mysql.com/)
[![Redis](https://img.shields.io/badge/Redis-7.x-DC382D.svg)](https://redis.io/)
[![Celery](https://img.shields.io/badge/Celery-5.4%2B-37B24D.svg)](https://docs.celeryq.dev/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

An enterprise-grade, asynchronous backend platform powering **ReCircle** — an AI-assisted smart waste collection, recycling logistics, processing tracking, and tokenized reward distribution ecosystem.

Built with Python 3.13, FastAPI (ASGI Uvicorn), SQLAlchemy 2.0 (AsyncIO with `asyncmy`), MySQL 8.4, Redis, Celery distributed worker queues, WebSockets real-time streaming, and Firebase Cloud Messaging (FCM).

---

## 📋 Table of Contents

1. [System Overview & Architecture](#1-system-overview--architecture)
2. [Platform Technology Stack](#2-platform-technology-stack)
3. [Repository Topology](#3-repository-topology)
4. [Database Schema & Data Models](#4-database-schema--data-models)
5. [Role-Based Access Control (RBAC)](#5-role-based-access-control-rbac)
6. [Complete REST API Specification](#6-complete-rest-api-specification)
7. [WebSocket Gateway & Real-Time Telemetry](#7-websocket-gateway--real-time-telemetry)
8. [Event-Driven Notification Architecture](#8-event-driven-notification-architecture)
9. [Celery Distributed Background Queues](#9-celery-distributed-background-queues)
10. [Local Development & Environment Setup](#10-local-development--environment-setup)
11. [Testing & Quality Assurance](#11-testing--quality-assurance)
12. [Production Deployment & Resilience Guide](#12-production-deployment--resilience-guide)

---

## 1. System Overview & Architecture

ReCircle bridges individual waste generators (**Recyclers**), industrial recycling facilities (**Recycling Factories**), and platform supervisors (**Admins**) through an integrated digital workflow:

```mermaid
graph TD
    Client[Android App / Web Client] -->|HTTPS REST API| FastAPI[FastAPI ASGI Application]
    Client -->|WebSocket WSS| WSGateway[WebSocket Connection Manager]
    
    FastAPI -->|Async ORM| MySQL[(MySQL 8.4 Database)]
    FastAPI -->|Session & Auth| Redis[(Redis Cache & Session Store)]
    FastAPI -->|Async Tasks| Celery[Celery Task Producer]
    
    Celery -->|Queue Broker| Redis Broker[(Redis Broker)]
    Redis Broker -->|Task Processing| Worker[Celery Async Workers]
    
    Worker -->|Push Notifications| FCM[Firebase Cloud Messaging API]
    Worker -->|Image Optimization| Cloudinary[Cloudinary CDN Storage]
    
    WSGateway <-->|Room PubSub| Redis
```

### Core Architectural Pillars
- **Zero Dummy Data Guarantee**: Every listing, user profile, pickup request, factory card, and notification is served directly from MySQL without hardcoded fallbacks or simulated mock data.
- **Asynchronous Execution**: Fully async request pipeline using FastAPI + SQLAlchemy 2.0 `AsyncSession` + `asyncmy` driver.
- **Persistent Event Stream**: Multi-channel notification dispatch guarantees that every lifecycle event is recorded in the `notifications` database table, streamed live over WebSockets to connected clients, and dispatched as FCM push notifications to offline devices.
- **Dynamic Reward Calculations**: Category-normalized points rates dynamically scale based on verified collection weights, auto-crediting user wallets upon verified pickup completion.

---

## 2. Platform Technology Stack

| Layer | Component | Version / Library | Purpose |
| :--- | :--- | :--- | :--- |
| **Runtime** | Python | 3.13+ | High-performance Python execution runtime |
| **Framework** | FastAPI | `0.115.0+` | ASGI web framework with OpenAPI schema auto-generation |
| **ASGI Server** | Uvicorn | `0.32.0+` | Production ASGI web server |
| **Database** | MySQL | `8.4` | Relational storage for listings, users, transactions, and logs |
| **Database Driver** | asyncmy | `0.2.9+` | High-throughput pure Python async MySQL driver |
| **ORM** | SQLAlchemy | `2.0.32+` | Asynchronous ORM mapper |
| **Database Migrations**| Alembic | `1.13.2+` | Schema evolution & migration tracking |
| **In-Memory Cache** | Redis | `7.x` (`redis 4.6+`) | Session store, rate limiting, and Celery broker |
| **Task Queue** | Celery | `5.4.0+` | Asynchronous worker queues & scheduled background cron tasks |
| **Security & Auth** | Passlib / Argon2 | `argon2-cffi 23.1+` | Memory-hard password hashing |
| **Tokens** | PyJWT / python-jose| `3.3.0+` | Stateless JWT access token generation |
| **Real-time Engine** | FastAPI WebSockets | Built-in | Bi-directional streaming for GPS tracking & chat |
| **Media Storage** | Cloudinary | `1.41.0+` | CDN image storage for waste photos & factory proof |
| **Push Gateway** | Firebase Admin | FCM HTTP v1 | Real-time push notifications for mobile clients |

---

## 3. Repository Topology

```text
backend/
├── alembic/                      # Database migration scripts
│   ├── versions/                 # Revision scripts (001_initial_schema to 004_notifications)
│   └── env.py                    # Alembic migration environment config
├── app/
│   ├── api/                      # REST API routers
│   │   └── v1/
│   │       ├── admin.py          # Platform administration & analytics
│   │       ├── auth.py           # Registration, login, OTP verification, password reset
│   │       ├── categories.py     # Waste categories management
│   │       ├── chat.py           # Pickup request direct messaging
│   │       ├── factories.py      # Factory directory, search, reviews & stats
│   │       ├── notifications.py  # User notifications center & FCM tokens
│   │       ├── pickups.py        # Pickup request lifecycle & driver assignment
│   │       ├── processing.py     # Post-collection recycling stage updates
│   │       ├── rewards.py        # Tokenized reward points, transactions & payouts
│   │       ├── system.py         # System health & telemetry endpoints
│   │       ├── users.py          # User profile, location & wallet management
│   │       └── waste.py          # Waste listing creation, search & geolocation
│   ├── core/                     # Platform core configurations & middleware
│   │   ├── config.py             # Pydantic v2 settings management (`.env` validation)
│   │   ├── database.py           # SQLAlchemy 2.0 AsyncEngine & sessionmaker
│   │   ├── exceptions.py         # Custom exception hierarchy & standard error responses
│   │   ├── security.py           # JWT encoding/decoding & Argon2 hashing
│   │   └── session.py            # Redis connection management
│   ├── models/                   # SQLAlchemy declarative ORM models
│   │   ├── admin_action_log.py   # Audit logging for administrative operations
│   │   ├── chat_message.py       # In-app chat messages per pickup request
│   │   ├── driver.py             # Collection driver details & vehicle assignments
│   │   ├── email_otp.py          # Verification OTP code persistence
│   │   ├── factory.py            # Recycling factory profile & operating parameters
│   │   ├── factory_review.py     # Factory reviews and ratings by recyclers
│   │   ├── notification.py       # User persistent notification center records
│   │   ├── pickup_request.py     # Pickup logistics, scheduling & state machine
│   │   ├── processing_status.py  # Factory recycling processing steps
│   │   ├── reward_transaction.py # User reward point transaction history
│   │   ├── user.py               # Platform user accounts (`recycler`, `factory`, `admin`)
│   │   ├── waste_category.py     # Waste types (Plastics, E-Waste, Paper, Glass, Metals)
│   │   └── waste_listing.py      # Recycler waste posts with GPS coordinates
│   ├── repositories/             # Data access repository layer (SQLAlchemy abstractions)
│   ├── schemas/                  # Pydantic data validation schemas
│   ├── services/                 # Business logic service layer
│   │   ├── auth_service.py       # User onboarding, authentication & token issuance
│   │   ├── factory_service.py    # Factory management & geospatial search
│   │   ├── notification_service.py # Cross-channel event notification dispatch
│   │   ├── pickup_service.py     # Logistics state transitions, GPS telemetry & rewards
│   │   ├── reward_service.py     # Points calculation & wallet credit processing
│   │   └── waste_service.py      # Waste listing lifecycle & filtering
│   ├── tasks/                    # Celery background tasks
│   │   ├── maintenance_tasks.py  # Stale listing cleanup & daily reward aggregation
│   │   ├── notification_tasks.py # Async FCM push notification worker task
│   │   └── reward_tasks.py       # Automated reward payout execution tasks
│   ├── utils/                    # Helper utilities (Cloudinary, FCM, Logger, Maps)
│   └── websockets/               # WebSocket room connection manager & event dispatch
├── scripts/                      # System utility scripts
├── tests/                        # Comprehensive test suite (77 Unit & Integration tests)
│   ├── api/                      # REST API endpoint test suites
│   ├── unit/                     # Business service unit tests
│   └── conftest.py               # Pytest fixtures & async test database setup
├── celery_worker.py              # Celery worker process entry point
├── main.py                       # FastAPI application entry point
├── requirements.txt              # Production dependency specifications
└── start.py                      # Multi-process production launcher (API + Celery)
```

---

## 4. Database Schema & Data Models

The database schema consists of **13 core relational tables** managed via Alembic:

```mermaid
erDiagram
    users ||--o{ waste_listings : "posts"
    users ||--o{ factories : "owns"
    users ||--o{ reward_transactions : "earns"
    users ||--o{ notifications : "receives"
    users ||--o{ factory_reviews : "writes"
    
    waste_categories ||--o{ waste_listings : "categorizes"
    
    waste_listings ||--o{ pickup_requests : "generates"
    factories ||--o{ pickup_requests : "fulfills"
    
    pickup_requests ||--o{ processing_status : "tracks"
    pickup_requests ||--o{ chat_messages : "contains"
    pickup_requests ||--o{ drivers : "assigns"
```

### Table Definitions & Primary Columns

1. **`users`**: Platform user accounts.
   - Columns: `id`, `email`, `hashed_password`, `full_name`, `phone_number`, `user_type` (`recycler`, `factory`, `admin`), `avatar_url`, `fcm_token`, `reward_points`, `wallet_balance`, `latitude`, `longitude`, `address`, `is_verified`, `is_active`, `created_at`, `updated_at`, `deleted_at`.
2. **`factories`**: Verified recycling processing centers.
   - Columns: `id`, `user_id`, `name`, `factory_type`, `registration_number`, `address`, `latitude`, `longitude`, `contact_phone`, `contact_email`, `capacity_tons_per_day`, `operating_hours`, `rating`, `total_reviews`, `is_verified`, `created_at`, `updated_at`.
3. **`waste_categories`**: Standardized recycling waste categories.
   - Columns: `id`, `name`, `code` (`plastic`, `paper`, `glass`, `metal`, `electronic`, `organic`), `description`, `icon_url`, `reward_rate` (Points per KG), `co2_savings_per_kg`, `is_active`.
4. **`waste_listings`**: User-submitted waste items for pickup.
   - Columns: `id`, `user_id`, `category_id`, `title`, `description`, `quantity_kg`, `images`, `pickup_address`, `pickup_latitude`, `pickup_longitude`, `status` (`available`, `requested`, `accepted`, `scheduled`, `in_transit`, `collected`, `completed`, `cancelled`), `reward_points_earned`, `created_at`, `updated_at`.
5. **`pickup_requests`**: Logistics collection requests initiated by factories.
   - Columns: `id`, `waste_listing_id`, `factory_id`, `status` (`requested`, `accepted`, `scheduled`, `in_transit`, `collected`, `completed`, `rejected`, `cancelled`), `scheduled_date`, `scheduled_time_slot`, `offered_price`, `driver_name`, `driver_phone`, `vehicle_number`, `driver_latitude`, `driver_longitude`, `driver_speed`, `driver_heading`, `telemetry_updated_at`, `actual_weight_kg`, `completed_at`, `created_at`, `updated_at`.
6. **`notifications`**: Persistent user notification inbox records.
   - Columns: `id`, `user_id`, `title`, `body`, `type` (`request`, `status`, `reward`, `system`, `chat`), `reference_id`, `reference_type`, `is_read`, `created_at`.
7. **`reward_transactions`**: Audit ledger for point earnings and redemptions.
   - Columns: `id`, `user_id`, `transaction_type` (`credit`, `debit`), `points`, `amount_inr`, `description`, `reference_id`, `created_at`.
8. **`processing_status`**: Post-collection material treatment stages.
   - Columns: `id`, `pickup_request_id`, `stage` (`received`, `sorting`, `washing`, `shredding`, `baling`, `recycled`), `notes`, `created_at`.
9. **`chat_messages`**: Real-time communication between recycler and factory driver.
   - Columns: `id`, `pickup_request_id`, `sender_id`, `receiver_id`, `message`, `is_read`, `created_at`.

---

## 5. Role-Based Access Control (RBAC)

ReCircle enforces multi-tiered security using JWT claims (`user_type` payload):

| User Role | Permissions & Access Scope |
| :--- | :--- |
| **`recycler`** | Create & manage personal waste listings, request rewards redemption, rate recycling factories, send chat messages on active pickups, view personal notification inbox. |
| **`factory`** | Search nearby waste listings, initiate collection pickup requests, assign collection drivers & vehicles, update live GPS telemetry, mark collections, update processing stages, view factory analytics. |
| **`admin`** | Platform-wide administrative dashboard, user management (verify/suspend), factory verification, category reward rate adjustments, system metric monitoring, full audit log access. |

---

## 6. Complete REST API Specification

### Authentication & Security (`/api/v1/auth`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Register a new user (`recycler` or `factory`) | Public |
| `POST` | `/auth/login` | Authenticate user and issue JWT access token | Public |
| `POST` | `/auth/send-otp` | Trigger email verification OTP code | Public |
| `POST` | `/auth/verify-otp` | Validate verification OTP code | Public |
| `POST` | `/auth/reset-password` | Execute password reset using OTP verification code | Public |

### User Management (`/api/v1/users`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/users/me` | Retrieve authenticated user profile | Authenticated |
| `PUT` | `/users/me` | Update personal profile details & address | Authenticated |
| `PUT` | `/users/location` | Update user default GPS coordinates | Authenticated |
| `POST` | `/users/avatar` | Upload profile image to Cloudinary CDN | Authenticated |

### Waste Listing Directory (`/api/v1/waste`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/waste/` | Create a new waste listing with photos and location | Recycler |
| `GET` | `/waste/` | Search & filter active waste listings | Authenticated |
| `GET` | `/waste/my-listings` | Retrieve listings submitted by current user | Authenticated |
| `GET` | `/waste/nearby` | Geospatial radius search for nearby listings | Factory / Admin |
| `GET` | `/waste/{id}` | Get detailed breakdown of a waste listing | Authenticated |
| `PUT` | `/waste/{id}` | Modify waste listing parameters | Owner / Admin |
| `DELETE`| `/waste/{id}` | Soft delete waste listing | Owner / Admin |

### Recycling Factory Directory (`/api/v1/factories`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/factories/` | List all verified recycling centers | Authenticated |
| `GET` | `/factories/nearby` | Search factories ordered by distance from user GPS | Authenticated |
| `GET` | `/factories/{id}` | Retrieve factory profile, stats & active listings | Authenticated |
| `POST` | `/factories/{id}/reviews`| Submit review and rating for a factory | Recycler |

### Pickup Request Logistics (`/api/v1/pickups`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/pickups/` | Request waste collection pickup for a listing | Factory |
| `GET` | `/pickups/` | List pickup requests associated with user | Authenticated |
| `GET` | `/pickups/{id}` | Retrieve pickup details, driver info & status | Authenticated |
| `PUT` | `/pickups/{id}/schedule`| Confirm date and time slot for collection | Recycler / Factory |
| `PUT` | `/pickups/{id}/assign-driver` | Assign driver name, phone & vehicle number | Factory |
| `PUT` | `/pickups/{id}/driver-location` | Ingest live driver GPS coordinates | Factory / Driver |
| `PUT` | `/pickups/{id}/collect` | Confirm physical collection of waste | Factory / Driver |
| `PUT` | `/pickups/{id}/complete` | Verify weight, credit rewards & mark complete | Factory / Admin |

### Rewards & Wallet (`/api/v1/rewards`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/rewards/balance` | Retrieve current reward points & INR balance | Authenticated |
| `GET` | `/rewards/history` | Ledger history of credits and redemptions | Authenticated |
| `POST` | `/rewards/redeem` | Submit request to convert points to cash payout | Recycler |

### Notifications Center (`/api/v1/notifications`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/notifications/` | Retrieve user notification inbox | Authenticated |
| `PUT` | `/notifications/{id}/read` | Mark specific notification as read | Authenticated |
| `PUT` | `/notifications/read-all` | Mark all inbox notifications as read | Authenticated |
| `POST` | `/notifications/register-device` | Store mobile FCM push token | Authenticated |

---

## 7. WebSocket Gateway & Real-Time Telemetry

ReCircle provides a WebSocket gateway (`app/websockets/connection_manager.py`) supporting real-time rooms:

### Streaming Endpoints
1. **Live GPS Logistics Tracking**: `ws://<server>/api/v1/ws/live`
   - Rooms: `pickup_{pickup_id}`
   - Transmits continuous truck coordinates, speed, and heading to recycler live maps.
2. **Personal Notification Channel**: `ws://<server>/api/v1/ws/notifications/{user_id}`
   - Rooms: `notifications_{user_id}`
   - Streams instant pop-up notifications when events fire.
3. **In-App Pickup Chat**: `ws://<server>/api/v1/ws/chat/{pickup_id}`
   - Rooms: `chat_{pickup_id}`
   - Enables instant text messaging between recycler and assigned driver/factory.

---

## 8. Event-Driven Notification Architecture

Whenever an action occurs, `NotificationService` automatically:
1. Creates a persistent record in the `notifications` database table.
2. If recipient is connected via WebSocket, broadcasts the payload live to their `notifications_{user_id}` room.
3. If recipient is offline and has an active FCM token, queues `send_push_notification_task` via Celery to dispatch an FCM push notification.

```text
Event 1: Request Created       -> Recycler notified of new collection offer
Event 2: Schedule Confirmed    -> Factory notified of agreed pickup slot
Event 3: Driver Assigned       -> Recycler receives driver & vehicle details
Event 4: Logistics In-Transit  -> Recycler notified driver is en route
Event 5: Driver Arrived        -> Recycler alerted truck is at location
Event 6: Waste Collected       -> Recycler notified waste picked up
Event 7: Processing Stage      -> Recycler notified of recycling phase (Sorting/Shredding)
Event 8: Pickup Completed      -> Recycler receives final weight & points credit notice
Event 9: Direct Chat Message   -> Counterparty receives instant messaging push
```

---

## 9. Celery Distributed Background Queues

Background processing is powered by **Celery** using Redis as broker and result backend:

- **`send_push_notification_task`**: Asynchronously contacts Google Firebase Cloud Messaging HTTP v1 API to deliver push alerts without blocking API responses.
- **`expire_pending_pickups`**: Periodic cron task that automatically cancels unfulfilled pickup offers exceeding 48 hours.
- **`aggregate_daily_rewards`**: Aggregates platform CO2 offset metrics and total recycled weight statistics every midnight.

---

## 10. Local Development & Environment Setup

### Prerequisites
- Python 3.13+
- MySQL 8.4 Server
- Redis Server 7.x

### Step-by-Step Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/recircle/recircle-backend.git
   cd recircle-backend
   ```

2. **Create and activate virtual environment**:
   ```bash
   python -m venv venv
   # Windows (PowerShell)
   .\venv\Scripts\Activate.ps1
   # Linux / macOS
   source venv/bin/activate
   ```

3. **Install enterprise runtime & development dependencies**:
   ```bash
   pip install -r requirements.txt
   pip install -r requirements-dev.txt
   ```

4. **Configure Environment Variables**:
   Copy `.env.example` to `.env` and adjust database credentials:
   ```env
   PROJECT_NAME="ReCircle Backend"
   ENVIRONMENT="development"
   DEBUG=True
   
   DATABASE_URL="mysql+asyncmy://root:password@localhost:3306/recircle_db"
   REDIS_URL="redis://localhost:6379/0"
   
   SECRET_KEY="replace-with-a-secure-random-secret-key"
   ALGORITHM="HS256"
   ACCESS_TOKEN_EXPIRE_MINUTES=10080
   
   CLOUDINARY_CLOUD_NAME="your-cloud-name"
   CLOUDINARY_API_KEY="your-api-key"
   CLOUDINARY_API_SECRET="your-api-secret"
   ```

5. **Initialize Database & Run Alembic Migrations**:
   ```bash
   # Run migration scripts to create schema tables
   alembic upgrade head
   ```

6. **Start Backend Servers**:
   - **FastAPI API Server**:
     ```bash
     python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
     ```
   - **Celery Worker Engine**:
     ```bash
     celery -A celery_worker.celery_app worker --loglevel=info -P threads
     ```

---

## 11. Testing & Quality Assurance

The backend repository includes a complete pytest test suite covering business logic, repository layers, auth, pickup state transitions, and API endpoints.

### Executing the Test Suite

```bash
# Execute unit and integration tests
.\venv\Scripts\python.exe -m pytest

# Execute tests with coverage report
.\venv\Scripts\python.exe -m pytest --cov=app --cov-report=term-missing
```

---

## 12. Production Deployment & Resilience Guide

For enterprise production deployments, use `gunicorn` with `uvicorn` workers behind an Nginx reverse proxy:

```bash
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000
```

### System Health & Monitoring
- Health Check Endpoint: `GET /api/v1/system/health`
- Prometheus Metrics: `GET /metrics`

---

*ReCircle Engineering Team &copy; 2026. All Rights Reserved.*
