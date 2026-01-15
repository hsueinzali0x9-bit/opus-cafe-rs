# Opus Cafe RS

A modern, comprehensive cafe management system built with Laravel 12, React 19, and Inertia.js v2.

## 🚀 Features

- **Point of Sale (POS):** Fast and intuitive interface for taking customer orders.
- **Kitchen Display System (KDS):** Real-time order tracking and management for kitchen staff.
- **Inventory Management:** Full control over categories, products, ingredients, and modifiers.
- **Recipe Management:** Dynamic cost calculation based on ingredient usage.
- **Reservation System:** Manage customer bookings and table availability.
- **CRM:** Customer profiles and detailed order history.
- **Analytics & Reports:** Comprehensive dashboard and reports for business insights.
- **Real-time Updates:** Powered by **Laravel Reverb** for instant POS and KDS synchronization.

## 🛠 Tech Stack

- **Backend:** Laravel 12 (PHP 8.4)
- **Frontend:** React 19 with Inertia.js v2
- **Real-time:** Laravel Reverb
- **Styling:** Tailwind CSS 4
- **Components:** Radix UI & Lucide React
- **Database:** MySQL 8.0 (Running in Docker)
- **Cache/Queue:** Redis (Running in Docker)
- **Testing:** Pest 4

## 📦 Prerequisites

- **PHP 8.4+**
- **Node.js 20+**
- **Composer**
- **Docker & Docker Compose** (For MySQL and Redis)
- **Windows/macOS:** [Laravel Herd](https://herd.laravel.com) (Highly Recommended)

## ⚙️ Quick Start (Initial Setup)

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd opus_cafe_rs
   ```

2. **Set up Environment:**
   ```bash
   cp .env.example .env
   ```

3. **Start Databases (Docker):**
   ```bash
   docker-compose up -d
   ```

4. **Install Dependencies & Seed:**
   ```bash
   composer install
   php artisan key:generate
   php artisan migrate:fresh --seed
   npm install
   npm run build
   ```

5. **Start Development Servers:**
   ```bash
   # In one terminal:
   php artisan serve
   
   # In another:
   npm run dev
   
   # For Real-time (Reverb):
   php artisan reverb:start
   ```

## 🚚 Phase 3: Moving to a Destination PC

Once the files are transferred to a new machine:

1. **Start Docker:** Ensure Docker is running and start the database services:
   ```bash
   docker-compose up -d
   ```

2. **Install Dependencies:**
   ```bash
   composer install
   npm install
   ```

3. **Configure Environment:**
   Create your `.env` file and ensure `DB_HOST` and `REDIS_HOST` are set to `127.0.0.1`.
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

4. **Initialize Database:**
   ```bash
   php artisan migrate --seed
   ```

5. **Build Assets:**
   ```bash
   npm run build
   ```

## 🔑 Default Credentials

- **Admin Email:** `admin@example.com`
- **Password:** `password`

## 🧪 Testing

The project uses Pest for testing. Run all tests with:
```bash
php artisan test
```

## 📜 License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
