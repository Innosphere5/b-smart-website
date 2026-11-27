<div align="center">
  <img src="./public/logo.jpg" alt="B'Smart Dresses Logo" width="110" />
  <h1>B'Smart Dresses — Customer Storefront (<code>b-smart-website</code>)</h1>
  <p>
    <strong>Production Next.js App Router e-commerce storefront with dynamic school &amp; class filtering, Firebase session auth, live order tracking, and real-time delivery closure synchronization.</strong>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Supabase-PostgreSQL_%26_CDC-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
    <img src="https://img.shields.io/badge/Firebase-Auth-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" alt="Firebase Auth" />
  </p>
</div>

---

## Table of Contents

- [About the Project](#about-the-project)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [System Design & Architecture](#system-design--architecture)
- [Real-Time Store Closure & Sync Flow](#real-time-store-closure--sync-flow)
- [Project Structure](#project-structure)
- [API Endpoints](#api-endpoints)
- [Environment Variables](#environment-variables)
- [Getting Started](#getting-started)
- [Scripts](#scripts)
- [Security & Privacy Notes](#security--privacy-notes)

---

## About the Project

`b-smart-website` serves as the customer-facing web application within the **B'Smart Dresses** omnichannel ecosystem:

1. **Customer Web Storefront (`b-smart-website`)** — Next.js application providing school/class/category catalog browsing, cart & checkout, authentication, live order tracking, PDF invoices, and real-time store status enforcement.
2. **Express API & SSE Backend (`admin-app-backend`)** — Handles server-side PDF invoice generation, Cloudinary image uploads, and Server-Sent Events (SSE) broadcasting for live order and shop-status updates.
3. **Mobile Admin Application (`bsmart-admin-app`)** — Expo / React Native app used by store administrators to manage inventory, accept/decline orders, maintain school/class/category masters, and toggle store delivery closures in real time.

All three applications share **Supabase PostgreSQL** as the central source of truth with real-time Change Data Capture (CDC).

---

## Key Features

- **Dynamic School & Class Catalog**
  - Filter uniforms by **School**, **Class**, and **Category** backed by dynamic master registries.
  - Size-level pricing and real-time stock status (`In Stock`, `Low Stock`, `Out of Stock`).
- **Authentication & Route Protection**
  - Email/Password and Google OAuth authentication via **Firebase Authentication**.
  - HTTP-only/Edge session cookie (`bsmart_session`) synchronized through `/api/auth/session` and enforced by `middleware.js` on protected routes (`/account`, `/orders`).
- **Cart, Checkout & Order Tracking**
  - Persistent cart state (`CartContext`) with minimum order validation and delivery notice support.
  - Real-time order lifecycle tracking (`pending` → `accepted` → `completed` / `declined`) with live toast notifications (`NotificationContext`) and downloadable PDF order forms.
- **Real-Time Delivery Closure Control**
  - Dynamic SSR (`force-dynamic`) reads live store status from Supabase on initial page load to eliminate stale static-HTML flashes.
  - Dual-channel real-time updates (Supabase `postgres_changes` CDC + Express SSE `shop_status_updated` + focus/visibility revalidation + polling fallback) with monotonic `updatedAt` timestamp guards.
  - Supports both **Full Store Lock** (`DeliveryClosedPage`) and **Queue-Orders Mode** (`ShopClosureBanner`, `ShopClosurePopup`, and checkout delay confirmation modal) with automatic expiration once `reopenDate` arrives.
- **Interactive FAQ & SEO Architecture**
  - Category-filterable FAQ accordion (`FaqSection`) aligned with `FAQPage` JSON-LD structured data.
  - Dedicated SEO landing pages, `LocalBusiness` & `BreadcrumbList` JSON-LD schemas, dynamic `sitemap.js`, and `robots.js`.

---

## Tech Stack

<p align="left">
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/JavaScript-ES2024-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Firebase_Auth-FFCA28?style=flat-square&logo=firebase&logoColor=black" alt="Firebase" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white" alt="Express.js" />
  <img src="https://img.shields.io/badge/Cloudinary-3448C5?style=flat-square&logo=cloudinary&logoColor=white" alt="Cloudinary" />
  <img src="https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
  <img src="https://img.shields.io/badge/ESLint-4B32C3?style=flat-square&logo=eslint&logoColor=white" alt="ESLint" />
</p>

| Layer | Icon & Technology | Purpose |
| --- | --- | --- |
| **Frontend Framework** | ![Next.js](https://img.shields.io/badge/-Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white) ![React](https://img.shields.io/badge/-React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB) | App Router, Dynamic SSR (`force-dynamic`), API Route Handlers, Client UI |
| **Styling & Icons** | ![Tailwind CSS](https://img.shields.io/badge/-Tailwind_CSS_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white) | Brand design system, responsive mobile drawer, Lucide React icons, `next/font/google` |
| **Database & Realtime** | ![Supabase](https://img.shields.io/badge/-Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white) ![PostgreSQL](https://img.shields.io/badge/-PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white) | Primary catalog, order, notification, and `sys_shop_status` persistence + Realtime CDC |
| **Authentication** | ![Firebase](https://img.shields.io/badge/-Firebase_Auth-FFCA28?style=flat-square&logo=firebase&logoColor=black) | Email/Password & Google OAuth paired with Next.js Edge Middleware session cookies |
| **Streaming & PDFs** | ![Express](https://img.shields.io/badge/-Express.js-000000?style=flat-square&logo=express&logoColor=white) ![Node.js](https://img.shields.io/badge/-Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white) | Proxied Server-Sent Events (`/api/realtime/stream`) & PDF invoice generation |
| **Media & Hosting** | ![Cloudinary](https://img.shields.io/badge/-Cloudinary-3448C5?style=flat-square&logo=cloudinary&logoColor=white) ![Vercel](https://img.shields.io/badge/-Vercel-000000?style=flat-square&logo=vercel&logoColor=white) | Product image CDN delivery and production web hosting |
| **Code Quality** | ![ESLint](https://img.shields.io/badge/-ESLint-4B32C3?style=flat-square&logo=eslint&logoColor=white) | Linting via `eslint-config-next` |

---

## System Design & Architecture

```mermaid
flowchart TB
    subgraph Clients["Client Applications"]
        Web["Customer Browser<br/>(Next.js React 19 Client)"]
        Admin["Store Admin Mobile App<br/>(Expo / React Native)"]
    end

    subgraph NextLayer["Next.js Web Server (b-smart-website)"]
        MW["Edge Middleware<br/>(Session Guard)"]
        SSR["Dynamic SSR Layout<br/>(force-dynamic, no-store)"]
        API["Next.js API Routes<br/>(/api/products, /api/orders, /api/shop-status, ...)"]
        Proxy["Next.js Rewrite Proxy<br/>(/api/realtime/stream)"]
    end

    subgraph Services["Backend & Managed Services"]
        SB[("Supabase PostgreSQL<br/>+ Realtime CDC")]
        Express["Express Backend<br/>(SSE Broadcaster & PDF Engine)"]
        FB["Firebase Auth<br/>(Identity Provider)"]
        CLD["Cloudinary<br/>(Image CDN)"]
    end

    Web --> MW --> SSR --> Web
    Web --> API --> SB
    Web <-->|"WebSocket CDC"| SB
    Web <-->|"SSE Stream"| Proxy --> Express
    Web <-->|"OAuth / Email Auth"| FB

    Admin <-->|"REST + Upsert"| SB
    Admin -->|"Mirror & SSE Trigger"| Express
    Admin -->|"Optional Cache Sync"| API
    Express <--> SB
    API --> CLD
```

### Architectural Principles

1. **Single Source of Truth**: Supabase PostgreSQL holds `products`, `orders`, `notifications`, and system configuration rows (`sys_shop_status`, `sys_master_registry`).
2. **Dynamic Request-Time SSR**: `app/layout.jsx` opts into `force-dynamic` with `cache: 'no-store'` server Supabase fetches so every incoming request renders the authoritative store status immediately without stale CDN HTML.
3. **Resilient Real-Time Fan-Out**: Clients receive updates via Supabase Realtime `postgres_changes`, Express SSE (`EventSource`), tab visibility/focus listeners, and short-interval polling—protected by monotonic `updatedAt` timestamp comparisons so out-of-order responses never revert newer state.
4. **Optimistic Concurrency on Writers**: Both Next.js and Express `POST /api/shop-status` handlers verify incoming `updatedAt` against the persisted DB timestamp before upserting, preventing cold-start or delayed mirror requests from clobbering newer updates.

---

## Real-Time Store Closure & Sync Flow

```mermaid
sequenceDiagram
    participant Admin as Admin Mobile App
    participant DB as Supabase PostgreSQL
    participant Express as Express SSE Backend
    participant Web as Customer Website (ShopStatusContext)

    Admin->>DB: Upsert sys_shop_status (onConflict: id, updatedAt)
    par Background Mirror
        Admin->>Express: POST /api/shop-status (with updatedAt)
        Express->>Express: Timestamp check & SSE broadcast (shop_status_updated)
    and Realtime CDC Push
        DB-->>Web: postgres_changes event (notifications: sys_shop_status)
    end
    Express-->>Web: SSE event (shop_status_updated)
    Web->>Web: Monotonic updatedAt guard + expiration check
    Web->>Web: Render DeliveryClosedPage OR Storefront + Banner/Popup
```

---

## Project Structure

```text
b-smart-website/
├── app/
│   ├── layout.jsx                      # Root dynamic layout, JSON-LD schemas, Context providers
│   ├── page.jsx                        # Storefront entry page
│   ├── globals.css                     # Tailwind v4 theme tokens & component utilities
│   ├── robots.js & sitemap.js          # Search engine crawling & dynamic sitemap
│   ├── account/ orders/ cart/ checkout/ # Authenticated & shopping flow pages
│   ├── login/ register/ forgot-password/# Firebase Auth pages
│   ├── product/[id]/ order-confirmation/# Product detail & live order tracking pages
│   ├── best-*/ school-uniforms-bathinda/# SEO landing routes
│   └── api/
│       ├── auth/session/               # Session cookie sync endpoint
│       ├── products/                   # Product catalog & stock endpoints
│       ├── orders/                     # Order CRUD, status, cancel, complete, PDF proxy
│       ├── schools/ classes/ categories/# Dynamic master endpoints
│       ├── notifications/              # Notification feed & read state endpoints
│       ├── shop-status/                # Live store closure status GET/POST endpoint
│       └── upload/                     # Media upload endpoint
├── components/
│   ├── StorefrontClient.jsx            # Main storefront view (Hero, Schools, Catalog, How It Works, FAQ)
│   ├── FaqSection.jsx                  # Filterable FAQ accordion & helpline CTA
│   ├── DeliveryClosedGate.jsx          # Storefront gate based on live closure & allowOrders state
│   ├── DeliveryClosedPage.jsx          # Full-page closure notice with reopen date & refresh
│   ├── ShopClosureBanner.jsx           # Sticky top announcement bar when orders are queued
│   ├── ShopClosurePopup.jsx            # Visitor closure modal notice
│   ├── Header.jsx & Footer.jsx         # Responsive navigation, mobile drawer & footer
│   ├── ProductCard.jsx & ProductSkeleton.jsx
│   └── NotificationCenter.jsx & NotificationToast.jsx
├── lib/
│   ├── AuthContext.jsx                 # Firebase auth state + session cookie sync
│   ├── CartContext.jsx                 # Cart & order tracking state
│   ├── NotificationContext.jsx         # Live customer notifications (CDC + SSE + polling)
│   ├── ShopStatusContext.jsx           # Live store closure state, CDC/SSE sync & expiration timer
│   ├── productCache.js                 # Shared server-side product cache helper
│   ├── supabase.js                     # Supabase client (no-store on server)
│   ├── firebase.js                     # Firebase client SDK initialization
│   └── api.js                          # Client API & localStorage SWR helpers
├── data/products.js                    # Fallback catalog seed data
├── middleware.js                       # Edge route protection for /account, /orders, and auth routes
├── public/logo.jpg                     # Storefront brand logo
└── next.config.mjs                     # Image remotePatterns, CORS headers & SSE proxy rewrites
```

---

## API Endpoints

| Route | Methods | Purpose |
| --- | --- | --- |
| `/api/shop-status` | `GET`, `POST` | Fetch or update live store closure settings with `no-store` headers and timestamp guards |
| `/api/products` | `GET`, `POST` | Fetch catalog with size-level pricing/stock or create products |
| `/api/products/[id]` | `GET`, `PUT`, `DELETE` | Single product lookup, update, or deletion |
| `/api/orders` | `GET`, `POST` | List customer orders or place a new order (deducts size stock & triggers notifications) |
| `/api/orders/[id]` | `GET`, `PUT`, `DELETE` | Inspect, update, or remove a specific order |
| `/api/orders/[id]/status` | `POST`, `PUT` | Update order acceptance/decline status |
| `/api/orders/[id]/complete` | `POST` | Customer order completion confirmation |
| `/api/orders/[id]/cancel` | `POST` | Cancel order and restore inventory stock |
| `/api/orders/[id]/pdf` | `GET` | Stream/download order PDF invoice |
| `/api/schools`, `/api/classes`, `/api/categories` | `GET` | Retrieve dynamic school, class, and category lists |
| `/api/notifications`, `/api/notifications/read-all`, `/api/notifications/[id]/read` | `GET`, `POST` | Retrieve and acknowledge customer notifications |
| `/api/auth/session` | `POST`, `DELETE` | Set or clear the `bsmart_session` cookie used by Edge Middleware |
| `/api/realtime/stream` | `GET` | Proxied SSE stream to the Express backend for real-time events |

---

## Environment Variables

Create a `.env.local` file in `b-smart-website/` using the following variable names (never commit real keys, tokens, or secrets to version control):

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://<your-supabase-project>.supabase.co
NEXT_PUBLIC_SUPABASE_KEY=<your-supabase-publishable-or-anon-key>

# Firebase Client Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=<your-firebase-api-key>
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=<your-project>.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=<your-firebase-project-id>
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=<your-project>.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=<your-sender-id>
NEXT_PUBLIC_FIREBASE_APP_ID=<your-firebase-app-id>
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=<your-measurement-id>

# Backend & Deployment URLs
NEXT_PUBLIC_API_URL=http://localhost:3000
EXPRESS_BACKEND_URL=http://localhost:5000
PRODUCTION_API_URL=https://<your-production-domain>
PRODUCTION_EXPRESS_BACKEND_URL=https://<your-express-backend-domain>
```

---

## Getting Started

### Prerequisites

- **Node.js** `>= 20.x`
- **npm** `>= 10.x`
- A configured **Supabase** project (with `products`, `orders`, and `notifications` tables and Realtime enabled) and **Firebase** project (Email/Password & Google providers enabled).

### Installation & Local Development

```bash
# 1. Navigate to the website directory
cd b-smart-website

# 2. Install dependencies
npm install

# 3. Configure local environment variables
cp .env.example .env.local   # or create .env.local with the keys above

# 4. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Next.js development server on port `3000` |
| `npm run build` | Builds the optimized production application |
| `npx next build --webpack` | Runs production build using Webpack bundler |
| `npm run start` | Starts the built production server |
| `npm run lint` | Runs ESLint across the codebase |

---

## Security & Privacy Notes

- Never commit `.env`, `.env.local`, service-role keys, Firebase admin private keys, or personal access tokens into Git.
- Public client keys should be scoped with strict Supabase Row Level Security (RLS) policies and Firebase authorized domains.
