# E-Learning Platform

Full-stack e-learning platform built with **Laravel** (REST API + Sanctum) and **React** (Vite + CSS) in a monorepo (`/backend`, `/frontend`).

## Prerequisites
- PHP 8.2+ (tested on PHP 8.5.9) with `pdo_mysql`
- Composer
- MySQL 8+ / MariaDB
- Node.js 20+ & npm

## Backend Setup (`/backend`)

1. Copy environment config and install dependencies:
   ```bash
   cd backend
   cp .env.example .env
   composer install
   php artisan key:generate
   ```

2. Create the MySQL databases (one for local dev, one for automated tests):
   ```sql
   CREATE DATABASE IF NOT EXISTS e_learning CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE DATABASE IF NOT EXISTS e_learning_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

3. Update `backend/.env` with your MySQL credentials (`DB_USERNAME`, `DB_PASSWORD`, `DB_PORT`).

4. Run migrations and seeders:
   ```bash
   php artisan migrate --seed
   ```

5. Start the API server:
   ```bash
   php artisan serve
   ```
   API base URL: `http://localhost:8000/api`

### Seeded Accounts & Coupons
All seeded accounts use the password `password`:
- **Admin:** `admin@elearning.test`
- **Teachers:** `teacher1@elearning.test`, `teacher2@elearning.test`
- **Students:** `student1@elearning.test`, `student2@elearning.test`, `student3@elearning.test`

Seeded coupon codes for cart checkout:
- `WELCOME20` (20% off)
- `STUDENT50` (50% off)

### Running Automated Tests
```bash
cd backend
php artisan test
```
Tests run against the `e_learning_test` MySQL database configured in `backend/phpunit.xml`.

### Key API Endpoints (`/api`)
- **Auth:** `POST /register`, `POST /login`, `POST /logout`, `GET /me`
- **Courses:** `GET /courses` (`?category=`, `?category_id=`, `?search=`, `?teacher_id=`), `GET /courses/{course}`, `POST /courses`, `PUT /courses/{course}`, `DELETE /courses/{course}`
- **Categories:** `GET /categories`, `POST /admin/categories`, `DELETE /admin/categories/{category}`
- **Lessons:** `GET /courses/{course}/lessons`, `POST /courses/{course}/lessons`, `PUT /lessons/{lesson}`, `DELETE /lessons/{lesson}`
- **Quizzes & History:** `GET /courses/{course}/quizzes`, `GET /quizzes/{quiz}`, `POST /courses/{course}/quizzes`, `POST /quizzes/{quiz}/submit`, `GET /my-quiz-attempts`
- **Enrollments, Cart & Checkout:** `POST /courses/{course}/enroll`, `GET /my-courses`, `PATCH /enrollments/{enrollment}/progress`, `GET/POST /cart`, `DELETE /cart/{course}`, `POST /coupons/validate`, `POST /checkout`
- **Admin:** `GET/POST /admin/users`, `PUT/DELETE /admin/users/{user}`, `GET/DELETE /admin/courses`, `GET/POST /admin/coupons`, `DELETE /admin/coupons/{coupon}`

## Frontend Setup (`/frontend`)

1. Copy environment config and install dependencies:
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   ```

2. Ensure `VITE_API_URL` in `frontend/.env` points to your running Laravel API (`http://localhost:8000/api`).

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   Frontend URL: `http://localhost:5173`

4. Build for production or run the linter:
   ```bash
   npm run lint
   npm run build
   ```
