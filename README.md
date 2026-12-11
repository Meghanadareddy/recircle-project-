# ReCircle — Enterprise Smart Waste Collection & Tokenized Recycling Platform

[![Python](https://img.shields.io/badge/Backend-FastAPI_Python_3.11-009688.svg)](https://fastapi.tiangolo.com/)
[![Android](https://img.shields.io/badge/Mobile-Kotlin_Android_SDK_36-3DDC84.svg)](https://developer.android.com)
[![React](https://img.shields.io/badge/Web-React_19_TypeScript-61DAFB.svg)](https://react.dev/)
[![MySQL](https://img.shields.io/badge/Database-MySQL_8.0-4479A1.svg)](https://www.mysql.com/)
[![Redis](https://img.shields.io/badge/Cache-Redis_7.0-DC382D.svg)](https://redis.io/)
[![CI/CD](https://img.shields.io/badge/CI%2FCD-GitHub_Actions_Pipeline-2088FF.svg)](.github/workflows/recircle-master-pipeline.yml)

An enterprise-grade, full-stack recycling logistics and sustainability platform powering **ReCircle** — an AI-assisted smart waste collection, factory logistics, real-time driver GPS tracking, processing verification, tokenized reward distribution, and automated QA/Security pipeline ecosystem.

---

## 📋 Table of Contents

1. [System Overview & Architecture](#1-system-overview--architecture)
2. [Platform Components](#2-platform-components)
   - [Backend Service (`backend/`)](#-backend-service-backend)
   - [Android Mobile Application (`frontend/`)](#-android-mobile-application-frontend)
   - [Web Single-Page Application (`web/`)](#-web-single-page-application-web)
   - [Selenium E2E Test Suite (`selenium-tests/`)](#-selenium-e2e-test-suite-selenium-tests)
   - [Appium Android Test Suite (`appium-tests/`)](#-appium-android-test-suite-appium-tests)
3. [Master CI/CD & Automated QA Pipeline](#3-master-cicd--automated-qa-pipeline)
4. [Downloadable Excel Test Reports & Artifacts](#4-downloadable-excel-test-reports--artifacts)
5. [Local Setup & Quick Start Guide](#5-local-setup--quick-start-guide)
6. [Repository Topology](#6-repository-topology)

---

## 1. System Overview & Architecture

ReCircle connects waste generators (**Recyclers**), processing plants (**Recycling Factories**), logistics collection drivers, and system supervisors (**Admins**) through an integrated, data-driven workflow:

```mermaid
graph TD
    ClientWeb[React 19 Web SPA] -->|HTTPS REST / JSON| FastAPI[FastAPI Async Backend Server]
    ClientApp[Kotlin Android Native App] -->|HTTPS REST / JSON| FastAPI
    ClientWeb <-->|WSS WebSockets| WSManager[WebSocket Real-Time Gateway]
    ClientApp <-->|WSS WebSockets| WSManager

    FastAPI -->|Async ORM| MySQL[(MySQL 8.0 Primary DB)]
    FastAPI -->|Session & Rate Limiting| Redis[(Redis 7.0 Cache & PubSub)]
    FastAPI -->|Async Job Queue| Celery[Celery Task Workers]

    WSManager <-->|Channel PubSub| Redis
    Celery -->|Queue Broker| Redis

    CI[GitHub Actions CI/CD Pipeline] -->|Execute 1800+ Test Cases| Reports[Excel Test Report Generator]
    Reports -->|Artifact Uploads| GitHubArtifacts[Downloadable Excel Artifacts]
```

### Core Architecture Pillars
- **Zero Dummy Data Standard**: 100% of user profiles, waste listings, pickup schedules, factory bids, and ledger transactions are generated from active database schemas.
- **Asynchronous FastAPI Engine**: Fully non-blocking request handling with Python 3.11, SQLAlchemy 2.0 `AsyncSession`, and `asyncmy` MySQL connector.
- **Real-Time Telemetry**: WebSockets stream driver GPS location coordinates (`/ws/tracking/{id}`), live pickup messaging (`/ws/chat/{id}`), and instant system notifications (`/ws/notifications`).
- **Tokenized Rewards System**: Dynamic calculation engine converting verified waste kilogram weights into redeemable wallet points and UPI payouts.

---

## 2. Platform Components

### ⚙️ Backend Service (`backend/`)
- **Framework**: Python 3.11 / FastAPI / Uvicorn ASGI
- **Database & Cache**: MySQL 8.0 & Redis 7.0
- **ORM & Migrations**: Async SQLAlchemy 2.0 & Alembic
- **Testing**: Pytest, AsyncIO, Locust baseline load tests
- **Guide**: See [backend/README.md](file:///e:/ReCircle/backend/README.md) for endpoint specs and database migrations.

### 📱 Android Mobile Application (`frontend/`)
- **Framework**: 100% Native Kotlin / Android Views / XML (SDK 36)
- **Architecture**: Clean MVVM with ViewBinding & Dagger Hilt DI
- **Networking & Live Telemetry**: Retrofit 2, OkHttp WebSockets, Room Database
- **Maps**: MapLibre Native SDK for live driver tracking & factory search
- **Guide**: See [frontend/README.md](file:///e:/ReCircle/frontend/README.md) for build flags and component guides.

### 🌐 Web Single-Page Application (`web/`)
- **Framework**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS with dark obsidian emerald design system
- **State & Data**: TanStack Query (React Query) & Zustand
- **Visuals**: Recharts analytics & MapLibre GL interactive mapping
- **Guide**: See [web/README.md](file:///e:/ReCircle/web/README.md) for web routing and deployment scripts.

### 🌐 Selenium E2E Test Suite (`selenium-tests/`)
- **Stack**: Node.js, Selenium WebDriver, openpyxl
- **Scope**: 300 automated browser E2E test cases covering login, navigation, marketplace listing, role routing, and XSS/SQLi sanitization.

### 📱 Appium Android Test Suite (`appium-tests/`)
- **Stack**: Node.js, Appium WebDriverIO, openpyxl
- **Scope**: 300 automated mobile E2E test cases covering native APK launch, stepper wizard, location permissions, and driver telemetry.

---

## 3. Master CI/CD & Automated QA Pipeline

The repository features a consolidated master GitHub Actions workflow defined in [.github/workflows/recircle-master-pipeline.yml](file:///e:/ReCircle/.github/workflows/recircle-master-pipeline.yml).

### Workflow Jobs Hierarchy

| Job Name | Category | Scope | Excel Report Output |
| :--- | :--- | :---: | :--- |
| **🌐 Selenium — Website Tests (300)** | Web E2E Browser Automation | 300 Cases | `selenium-web-report` |
| **📱 Appium — Android Tests (300)** | Native Android Mobile Suite | 300 Cases | `appium-android-report` |
| **⚙️ Unit Tests — API (300)** | Pytest API & Backend Unit Tests | 300 Cases | `unit-test-report` |
| **✅ Validation Tests (300)** | SAST, DAST & Security Review | 305 Cases | `validation-test-report` |
| **🚀 Deployment Status (300)** | Container & Deployment Checks | 300 Cases | `deployment-test-report` |
| **📈 Load Testing — Performance (300)** | 100 Virtual Users Load SLA | 300 Cases | `load-test-report` |
| **📊 Compile Master Report & Deploy** | Enterprise Master Aggregation | 300 Master | `full-e2e-report` |

---

## 4. Downloadable Excel Test Reports & Artifacts

All workflow runs automatically generate dark-themed, formatted Excel audit workbooks with executive KPI summaries, status badges, and step execution details:

1. 📄 **`full-e2e-report`**: [recircle_master_enterprise_300_test_cases.xlsx](file:///e:/ReCircle/recircle_master_enterprise_300_test_cases.xlsx)
2. 🌐 **`selenium-web-report`**: [selenium-tests/recircle_web_login_e2e_300_test_cases.xlsx](file:///e:/ReCircle/selenium-tests/recircle_web_login_e2e_300_test_cases.xlsx)
3. 📱 **`appium-android-report`**: [appium-tests/recircle_android_appium_e2e_300_test_cases.xlsx](file:///e:/ReCircle/appium-tests/recircle_android_appium_e2e_300_test_cases.xlsx)
4. ⚙️ **`unit-test-report`**: [recircle_backend_unit_tests_report.xlsx](file:///e:/ReCircle/recircle_backend_unit_tests_report.xlsx)
5. ✅ **`validation-test-report`**: [Vulnerability Test Results/findings.xlsx](file:///e:/ReCircle/Vulnerability%20Test%20Results/findings.xlsx)
6. 🚀 **`deployment-test-report`**: [recircle_deployment_test_report.xlsx](file:///e:/ReCircle/recircle_deployment_test_report.xlsx)
7. 📈 **`load-test-report`**: [backend/tests/performance/recircle_backend_load_test_report.xlsx](file:///e:/ReCircle/backend/tests/performance/recircle_backend_load_test_report.xlsx)

---

## 5. Local Setup & Quick Start Guide

### Prerequisites
- **Python**: 3.11 or higher
- **Node.js**: v20 or higher
- **JDK**: Java 21 (for Android debug build)
- **Database**: MySQL 8.0 & Redis 7.0

### Step 1: Clone Repository
```bash
git clone https://github.com/dhananjayroyal/ReCircle.git
cd ReCircle
```

### Step 2: Start Backend Server
```bash
cd backend
pip install -r requirements.txt
python migrate_db.py
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### Step 3: Start Web Frontend
```bash
cd web
npm install
npm run dev
```

### Step 4: Build Android Debug APK
```bash
cd frontend
./gradlew assembleDebug
```

### Step 5: Generate All Excel Audit Reports Locally
```bash
# Generate Master 300 Test Cases Excel Report
python generate_master_300_excel.py

# Generate Security & Validation Test Report
python generate_security_assessment.py

# Generate Deployment Verification Report
python generate_deployment_test_excel.py

# Generate Backend Unit Tests Report
python backend/tests/generate_unit_tests_excel.py
```

---

## 6. Repository Topology

```text
ReCircle/
├── .github/
│   └── workflows/
│       ├── recircle-master-pipeline.yml     # Unified Master CI/CD Workflow
│       └── recircle-e2e-qa-pipeline.yml     # E2E QA Workflow Entrypoint
├── backend/                                 # FastAPI Python Backend Service
│   ├── app/                                 # API routers, models, schemas, core services
│   ├── tests/                               # Unit, integration, performance & Excel scripts
│   ├── main.py                              # FastAPI ASGI application entrypoint
│   ├── migrate_db.py                        # Database schema initialization
│   └── requirements.txt                     # Backend dependencies
├── frontend/                                # Android Native Kotlin Application
│   ├── app/                                 # App module, MVVM activities, view models
│   ├── gradle/                              # Gradle wrapper files
│   └── build.gradle.kts                     # Android Gradle build configuration
├── web/                                     # React 19 Web SPA Application
│   ├── src/                                 # Components, pages, routes, hooks, stores
│   ├── package.json                         # Node.js web dependencies
│   └── vite.config.ts                       # Vite bundler configuration
├── selenium-tests/                          # Web E2E Automation & Excel Generator
├── appium-tests/                            # Android Mobile E2E Automation & Excel Generator
├── Vulnerability Test Results/              # Security Audit Findings & Excel Sheets
├── generate_master_300_excel.py             # Master Enterprise 300 Test Cases Generator
├── generate_security_assessment.py          # Security Assessment & Vulnerabilities Generator
├── generate_deployment_test_excel.py        # Deployment & Environment Verification Generator
└── README.md                                # Root Project Documentation
```

---

*ReCircle — Empowering Sustainable Waste Recycling with AI Telemetry, Verified Logistics, and Enterprise CI/CD Quality Assurance.*
