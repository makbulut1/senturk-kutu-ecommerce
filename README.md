# Şentürk Kutu E-Commerce Ecosystem 📦

This project is a high-performance, modular e-commerce ecosystem built with **Medusa V2** (Backend) and **Next.js 15** (Storefront). It is designed to scale and provide a premium user experience for Şentürk Kutu.

---

## 🏗️ Architecture Overview

The ecosystem consists of three main components orchestrated via Docker:

1.  **Backend (Medusa V2):** Headless commerce engine handling products, orders, customers, and fulfillment.
2.  **Storefront (Next.js):** Modern, fast, and SEO-optimized retail channel.
3.  **Infrastructure:** PostgreSQL (Database) and Redis (Cache/Event Bus).

---

## 🚀 Quick Start (Docker)

Ensure you have [Docker](https://www.docker.com/) installed and running.

### 1. Build and Start the System
From the root directory, run:
```bash
docker-compose up --build -d
```

### 2. Initial Setup (Migrations & Seed)
The first time you run the system, migrations will run automatically. To load Şentürk Kutu's custom data (Products, Regions, etc.), run:
```bash
docker exec -it medusa-backend-app npx medusa exec src/scripts/senturk-kutu-seed/seed.ts
```
*Note: This script also automatically updates the Storefront's `.env.local` with the new API key.*

---

## 🔗 Access Points

| Service | URL | Description |
| :--- | :--- | :--- |
| **Storefront** | [http://localhost:8000](http://localhost:8000) | Customer retail website |
| **Medusa Admin** | [http://localhost:9000/app](http://localhost:9000/app) | Management dashboard |
| **API Backend** | [http://localhost:9000](http://localhost:9000) | REST API endpoints |

---

## 📁 Directory Structure

```text
/senturk-kutu
├── senturk-kutu-ecommerce-backend/     # Medusa Projesi
│   ├── Dockerfile
│   └── src/scripts/senturk-kutu-seed/  # Özel Seed logic
├── senturk-kutu-ecommerce-storefront/  # Next.js Projesi
│   ├── Dockerfile
│   └── .env.local                      # Otomatik güncellenen dosya
└── docker-compose.yml                  # Global orkestrasyon dosyası
```

---

## 🛠️ Development Workflow

-   **Backend Changes:** Simply edit files in `senturk-kutu-ecommerce-backend/`. Docker uses volume mounts to reflect changes instantly.
-   **Storefront Changes:** Edit files in `senturk-kutu-ecommerce-storefront/`. Next.js Fast Refresh works inside Docker.
-   **Database:** Persistent data is stored in Docker volumes. To reset, use `docker-compose down -v`.

---

## 📄 License
© 2026 Şentürk Kutu. All rights reserved.
