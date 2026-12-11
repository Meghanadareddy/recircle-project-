# ReCircle Android Mobile App — Enterprise Engineering Guide

[![Android](https://img.shields.io/badge/Android-SDK_36-3DDC84.svg)](https://developer.android.com)
[![Kotlin](https://img.shields.io/badge/Kotlin-2.1.10-7F52FF.svg)](https://kotlinlang.org/)
[![Architecture](https://img.shields.io/badge/Architecture-Clean__MVVM-FF6F00.svg)](https://developer.android.com/topic/architecture)
[![Hilt](https://img.shields.io/badge/DI-Hilt_2.55-000000.svg)](https://dagger.dev/hilt/)
[![Room](https://img.shields.io/badge/Room-2.6.1-4285F4.svg)](https://developer.android.com/training/data-storage/room)
[![MapLibre](https://img.shields.io/badge/Maps-MapLibre_11.8-10B981.svg)](https://maplibre.org/)

An enterprise-grade native Android mobile application powering **ReCircle** — an AI-assisted smart waste collection, recycling logistics, live GPS telemetry, processing tracking, and tokenized reward platform.

Built using 100% **Android Views / XML / ViewBinding**, Clean MVVM Architecture, Kotlin Coroutines & Flow, Hilt Dependency Injection, Retrofit, OkHttp Native WebSockets, Room, DataStore, MapLibre Native, Coil, Lottie, and custom ReCircle UI components.

---

## 📋 Table of Contents

1. [Architecture & Design System](#1-architecture--design-system)
2. [Technology Stack](#2-technology-stack)
3. [Design Tokens & Theme System](#3-design-tokens--theme-system)
4. [Custom Component System](#4-custom-component-system)
5. [Real-Time WebSockets & Telemetry](#5-real-time-websockets--telemetry)
6. [API & Repository Architecture](#6-api--repository-architecture)
7. [Directory Topology](#7-directory-topology)
8. [Build & Quality Assurance](#8-build--quality-assurance)

---

## 1. Architecture & Design System

- **Pure Database Truth (Zero Dummy Data)**: Serves 100% real API data from the ReCircle FastAPI backend (`http://10.0.2.2:8000/api/v1` by default in the Android emulator). All hardcoded mock statistics, placeholder business records, and static fallbacks are completely eliminated.
- **Android Views / XML / ViewBinding Architecture**: Strict adherence to XML layout design, ViewBinding, ViewModel, Repository pattern, and Fragment navigation. **Zero Jetpack Compose** and **Zero Material Components** dependencies.
- **Permanent Dark Theme**: Enforces dark obsidian & emerald branding (`#080E09` background, `#0F1A11` surface) regardless of system light/dark settings.
- **Native Live Telemetry**: OkHttp WebSockets for driver GPS tracking (`/ws/tracking/{pickup_id}`), in-app pickup messaging (`/ws/chat/{pickup_id}`), and live notifications (`/ws/notifications`).

---

## 2. Technology Stack

| Component | Library / Framework | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Language** | Kotlin | `2.1.10` | Standard Android development language |
| **UI Framework** | Android Views + XML | Native | Lightweight XML layouts & custom views |
| **Binding** | ViewBinding | Native | Type-safe layout view referencing |
| **DI Engine** | Dagger Hilt | `2.55` | Centralized dependency injection |
| **Networking** | Retrofit + OkHttp | `2.11.0` / `4.12.0` | REST API communication & native WebSockets |
| **Asynchronous** | Kotlin Coroutines & Flow | `1.10.1` | Reactive UI streams & background dispatchers |
| **Storage** | Room & DataStore | `2.6.1` / `1.1.3` | Local database caching & session preferences |
| **Maps** | MapLibre Native SDK | `11.8.0` | Live GPS eco-fleet tracking & factory maps |
| **Image Loading** | Coil 3 | `3.1.0` | OkHttp-backed asynchronous image loading |
| **Animations** | Lottie | `6.6.2` | Vector keyframe UI micro-animations |

---

## 3. Design Tokens & Theme System

```xml
<resources>
    <!-- ReCircle Dark Theme Authoritative Color Tokens -->
    <color name="rec_background">#080E09</color>
    <color name="rec_surface">#0F1A11</color>
    <color name="rec_surface_2">#162019</color>
    <color name="rec_primary">#22C55E</color>
    <color name="rec_primary_container">#14532D</color>
    <color name="rec_on_primary">#000000</color>
    <color name="rec_outline">#1E3322</color>
    <color name="rec_text_primary">#F0FDF4</color>
    <color name="rec_text_secondary">#A7C4AE</color>
    <color name="rec_text_tertiary">#5A7A62</color>
    <color name="rec_error">#F87171</color>
    <color name="rec_warning">#FBBF24</color>
    <color name="rec_success">#4ADE80</color>
    <color name="rec_shimmer_base">#1E3322</color>
    <color name="rec_shimmer_highlight">#2D4F37</color>
</resources>
```

---

## 4. Custom Component System

Custom UI components located under `com.recircle.app.ui.components`:

- **`ReCButton`**: 52dp height, 14dp radius button with SpringAnimation press feedback and loading spinner state.
- **`ReCOutlineButton`**: Glassy outlined button with emerald border glow.
- **`ReCTextField`**: Custom input field with floating label, HugeIcon prefix, focus animation, error shake, and password visibility toggle.
- **`ReCCard`**: Obsidian translucent card container (`#0F1A11`) with 16dp rounded corners and subtle border stroke (`#1E3322`).
- **`ReCBottomSheet`**: Dark bottom sheet modal with 24dp top corners and drag handle (`ic_drag.xml`).
- **`ReCToolbar`**: 56dp glassy toolbar with back navigation button and dark theme title branding.
- **`ReCEmptyState`**: Clean empty state display for zero listings, zero notifications, and empty search results.
- **`ReCShimmer`**: Lifecycle-safe skeleton loading placeholder animation.
- **`ReCOtpInput`**: 6-digit auto-advancing, paste-enabled OTP verification widget.

---

## 5. Real-Time WebSockets & Telemetry

The application uses native OkHttp WebSockets for real-time data streaming (`com.recircle.app.core.network.WebSocketManager`):

- **Driver Telemetry**: `ws://<server>/ws/tracking/{pickup_id}?token=<JWT>`
- **Pickup Chat**: `ws://<server>/ws/chat/{pickup_id}?token=<JWT>`
- **Live Notifications**: `ws://<server>/ws/notifications?token=<JWT>`

---

## 6. API & Repository Architecture

All HTTP operations are defined in `ApiService.kt` and managed by Clean Architecture Repositories:

- `AuthRepository`: Login, Registration, OTP, Forgot/Reset Password, Session lifecycle.
- `UserRepository`: Profile fetching, avatar upload, user eco-statistics.
- `WasteRepository`: Listing creation, My Listings pagination, category queries.
- `FactoryRepository`: Nearby factory search, detail fetching, review submission.
- `PickupRepository`: Pickup request creation, status timeline, driver assignment, GPS tracking.
- `RewardRepository`: Wallet balance, transaction history, point redemption.
- `NotificationRepository`: In-app notification delivery and read status.
- `ChatRepository`: Messaging history and real-time chat frame dispatch.

The Android app defaults to `http://10.0.2.2:8000/api/v1/`, which reaches a backend running on the host computer from the Android emulator. To use a physical device or a different server, build with `-PRECIRCLE_API_BASE_URL=http://<server-ip>:8000/api/v1/`. The backend must be reachable on that host and port; for a physical device, allow port 8000 through the host firewall and keep both devices on the same network.

---

## 7. Directory Topology

```text
frontend/
├── app/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/recircle/app/
│   │   │   │   ├── core/               # Network clients, WebSockets, security & utils
│   │   │   │   ├── data/               # Models, Paging sources, DataSources & Repositories
│   │   │   │   ├── di/                 # Hilt Dagger Modules (NetworkModule, DatabaseModule)
│   │   │   │   ├── domain/             # Business use cases & domain validators
│   │   │   │   ├── ui/                 # ViewModels, Fragments, Adapters & Custom Components
│   │   │   │   │   ├── admin/          # Admin management views
│   │   │   │   │   ├── auth/           # Login, Register, OTP, Password Reset screens
│   │   │   │   │   ├── components/     # Custom ReC XML UI component library
│   │   │   │   │   ├── driver/         # Mobile driver GPS broadcast portal
│   │   │   │   │   ├── factory/        # Factory dashboard, pickups & processing screens
│   │   │   │   │   ├── home/           # Recycler home dashboard
│   │   │   │   │   ├── tracking/       # MapLibre live GPS tracking
│   │   │   │   │   └── waste/          # Waste creation stepper & listing details
│   │   │   │   └── util/               # Date formatters, view extensions & animations
│   │   │   └── res/                    # XML Layouts, Drawables, Colors, Themes & Styles
├── gradle/                             # Version catalog (`libs.versions.toml`)
├── build.gradle.kts                    # Root build script
└── settings.gradle.kts                 # Project module settings
```

---

## 8. Build & Quality Assurance

### Debug Build Assembly
```bash
./gradlew assembleDebug
```

### Unit Test Execution
```bash
./gradlew test
```

The APK binary will be output to `app/build/outputs/apk/debug/app-debug.apk`.

---

*ReCircle Mobile Android Architecture Team &copy; 2026. All Rights Reserved.*
