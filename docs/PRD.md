# PRODUCT REQUIREMENTS DOCUMENT (PRD)

## Simple Task Management Application

**Project Type:** Full-Stack Web Application  
**Project Purpose:** Front-End & Back-End Developer Intern Technical Test  
**Document Version:** 1.0  
**Status:** Ready for Development

---

# 1. PROJECT OVERVIEW

## 1.1 Project Description

Task Management Application adalah aplikasi berbasis web yang digunakan untuk mengelola dan memantau pekerjaan atau tugas dalam satu sistem terpusat.

Aplikasi memungkinkan pengguna untuk melakukan pengelolaan task mulai dari membuat, melihat, memperbarui, hingga menghapus task.

Setiap task memiliki informasi berupa judul, deskripsi, status pengerjaan, deadline, dan assignee (penanggung jawab).

Aplikasi menggunakan sistem autentikasi agar hanya pengguna yang sudah login dapat mengakses fitur utama.

Seluruh data disimpan secara permanen pada database PostgreSQL dan diakses melalui REST API yang dibangun menggunakan Python FastAPI.

## 1.2 Project Objectives

Tujuan utama project:

1. Mengimplementasikan aplikasi CRUD menggunakan arsitektur frontend dan backend terpisah.
2. Menerapkan autentikasi menggunakan JWT.
3. Mengimplementasikan relasi database antara user dan task.
4. Mengelola perubahan status dan deadline task.
5. Menyediakan API yang terstruktur dan terdokumentasi.
6. Menerapkan struktur kode yang modular, readable, dan mudah dikembangkan.
7. Menghasilkan aplikasi yang dapat dijalankan dan diuji secara lokal.

## 1.3 Target Users

Aplikasi memiliki dua jenis pengguna:

- **Administrator:** pengguna yang memiliki akses untuk mengelola seluruh task.
- **Regular User:** pengguna yang dapat melihat task dan melakukan pengelolaan task sesuai hak akses yang diberikan.

Untuk versi technical test, sistem dapat menggunakan satu akun administrator dan beberapa akun user yang disediakan melalui database seed.

---

# 2. TECHNOLOGY STACK

## 2.1 Frontend

| Technology | Purpose |
|---|---|
| Next.js | Frontend framework |
| React | UI library |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| Lucide React | Icons |
| Axios | HTTP requests |
| React Hook Form | Form management |
| Zod | Form validation |

Gunakan Next.js App Router.

## 2.2 Backend

| Technology | Purpose |
|---|---|
| Python | Programming language |
| FastAPI | REST API framework |
| SQLAlchemy | ORM |
| Pydantic | Request/response validation |
| PostgreSQL Driver (psycopg) | Database connection |
| python-jose | JWT handling |
| passlib / pwdlib | Password hashing |
| Alembic | Database migration |
| Uvicorn | ASGI server |

Pilih dependency yang kompatibel dengan versi Python yang digunakan. Gunakan implementasi autentikasi yang sederhana dan tidak membutuhkan infrastruktur tambahan.

## 2.3 Database

PostgreSQL sebagai database utama.

Seluruh data user dan task wajib disimpan di PostgreSQL.

## 2.4 Development Tools

- Visual Studio Code
- Git & GitHub
- Postman
- dbdiagram.io atau draw.io
- PostgreSQL
- pgAdmin (opsional)

## 2.5 Architecture

Gunakan arsitektur frontend-backend terpisah.

```text
                 USER
                   |
                   v
          NEXT.JS FRONTEND
          (React + TypeScript)
                   |
                   | HTTP / REST API
                   | JWT Bearer Token
                   v
             FASTAPI BACKEND
                   |
          ---------------------
          |         |         |
          v         v         v
       Routes    Schemas   Services
          |         |         |
          -----------|---------
                     |
                     v
                SQLAlchemy
                     |
                     v
                PostgreSQL
```

Frontend tidak boleh melakukan koneksi langsung ke database.

Seluruh operasi data harus melalui backend API.

---

# 3. FUNCTIONAL REQUIREMENTS

## 3.1 Authentication

### Description

Pengguna harus login sebelum dapat mengakses halaman utama aplikasi.

### Requirements

- Menyediakan halaman login.
- Login menggunakan username/email dan password.
- Backend melakukan validasi kredensial.
- Backend menghasilkan JWT access token ketika login berhasil.
- Token digunakan untuk mengakses endpoint yang membutuhkan autentikasi.
- Pengguna yang belum login diarahkan ke halaman login.
- Menyediakan fitur logout.
- Menyediakan mekanisme penanganan token expired.

### Login Flow

1. User membuka halaman login.
2. User memasukkan email dan password.
3. Frontend mengirim request ke backend.
4. Backend memvalidasi kredensial.
5. Jika valid, backend mengembalikan access token dan informasi user.
6. Frontend menyimpan token dengan mekanisme penyimpanan yang aman.
7. User diarahkan ke dashboard.

### Authentication Endpoint

`POST /api/v1/auth/login`

Request:

```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

Response:

```json
{
  "access_token": "jwt_token",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "name": "Administrator",
    "email": "admin@example.com"
  }
}
```

Catatan implementasi:
- Akun awal dapat dibuat melalui database seeding.
- Password harus disimpan dalam bentuk hash.
- Tidak perlu membuat fitur registrasi publik.
- JWT harus memiliki expiration time.

## 3.2 Dashboard

### Description

Dashboard merupakan halaman utama setelah pengguna berhasil login.

### Requirements

Dashboard menampilkan ringkasan data task.

Komponen dashboard:

1. Total Tasks
2. Todo Tasks
3. In Progress Tasks
4. Completed Tasks
5. Recent Tasks

Contoh informasi:

| Metric | Description |
|---|---|
| Total Tasks | Seluruh task |
| Todo | Task belum dikerjakan |
| In Progress | Task sedang dikerjakan |
| Done | Task selesai |

Dashboard harus mengambil data dari backend, bukan menggunakan data dummy permanen.

## 3.3 Task Management

### Description

Fitur utama aplikasi untuk melakukan pengelolaan seluruh task.

### Task Properties

Setiap task minimal memiliki atribut:

| Field | Type | Required |
|---|---|---|
| ID | Integer | Auto |
| Title | String | Yes |
| Description | Text | No |
| Status | Enum/String | Yes |
| Deadline | Date | Yes |
| Assignee ID | Integer | Yes |
| Created At | Datetime | Auto |
| Updated At | Datetime | Auto |

Status yang tersedia:

- Todo
- In Progress
- Done

### A. View Task

User dapat melihat seluruh task yang tersimpan di database.

Informasi yang ditampilkan:

- Task title
- Description
- Status
- Deadline
- Assignee
- Created date

Requirements:

- Menampilkan task dalam bentuk tabel.
- Menampilkan status menggunakan badge.
- Menampilkan assignee berdasarkan relasi user.
- Menampilkan informasi ketika belum ada task.
- Mendukung loading dan error state.
- Mendukung pagination jika jumlah task bertambah.

### B. Create Task

User dapat membuat task baru.

Form fields:

- Title
- Description
- Status
- Deadline
- Assignee

Requirements:

- Title wajib diisi.
- Description bersifat opsional.
- Status wajib dipilih.
- Deadline wajib diisi.
- Assignee wajib dipilih dari daftar user yang diperoleh melalui API.
- Validasi dilakukan di frontend dan backend.
- Setelah berhasil disimpan, daftar task diperbarui.

### C. Edit Task

User dapat memperbarui informasi task.

Fields yang dapat diperbarui:

- Title
- Description
- Status
- Deadline
- Assignee

Requirements:

- Form edit menampilkan data sebelumnya.
- Perubahan disimpan melalui backend API.
- Updated At diperbarui otomatis.
- Menampilkan notifikasi ketika berhasil atau gagal.

### D. Delete Task

User dapat menghapus task.

Requirements:

- Menyediakan tombol delete.
- Menampilkan konfirmasi sebelum penghapusan.
- Task dihapus dari database.
- Daftar task diperbarui setelah penghapusan berhasil.

### E. Update Task Status

User dapat mengubah status task.

Status:

Todo → In Progress → Done

Requirements:

- Status dapat diperbarui melalui dropdown atau kontrol status pada daftar task.
- Perubahan disimpan langsung ke database.
- Tampilan diperbarui setelah request berhasil.
- Tidak perlu mengikuti urutan status secara kaku. User dapat mengubah status kapan saja.

## 3.4 Assignee Management

### Description

Assignee merupakan user yang bertanggung jawab atas suatu task.

Daftar assignee diambil dari database melalui endpoint backend.

Requirements:

- Backend menyediakan endpoint untuk mengambil seluruh daftar user.
- Frontend menampilkan daftar user dalam dropdown.
- User dapat memilih assignee ketika membuat task.
- User dapat mengganti assignee ketika mengedit task.
- Setiap task memiliki satu assignee.
- Data assignee disimpan menggunakan foreign key ke tabel users.

Contoh dropdown:

```text
Select Assignee

- Administrator
- John Doe
- Jane Smith
```

---

# 4. USER INTERFACE REQUIREMENTS

## 4.1 Design Direction

Gunakan desain minimalis, modern, bersih, dan user-friendly.

Prioritaskan kemudahan penggunaan dibandingkan animasi atau dekorasi yang berlebihan.

### Visual Direction

- Clean dashboard layout.
- Sidebar navigation.
- Simple typography.
- Consistent spacing.
- Rounded cards.
- Subtle borders and shadows.
- Clear status indicators.
- Responsive layout.

### Suggested Color System

| Element | Color |
|---|---|
| Primary | Indigo / Blue |
| Todo | Gray |
| In Progress | Blue |
| Done | Green |
| Warning | Orange |
| Error | Red |
| Background | Light Gray |
| Surface | White |

## 4.2 Required Pages

### 1. Login Page

Components:
- Application logo/name.
- Email input.
- Password input.
- Login button.
- Validation message.

### 2. Dashboard Page

Components:
- Sidebar.
- Header.
- Summary cards.
- Recent task list.
- User profile section.

### 3. Task List Page

Components:
- Page title.
- Add Task button.
- Search input.
- Status filter.
- Task table.
- Action buttons (Edit/Delete).
- Pagination.

### 4. Create/Edit Task Modal or Page

Components:
- Title input.
- Description textarea.
- Status dropdown.
- Deadline date picker.
- Assignee dropdown.
- Save button.
- Cancel button.

Gunakan satu form component yang dapat digunakan kembali untuk create dan edit.

### 5. Not Found Page

Sediakan halaman 404 sederhana untuk route yang tidak ditemukan.

## 4.3 Responsive Design

Aplikasi harus dapat digunakan pada:

- Desktop
- Tablet
- Mobile

Pada layar kecil, sidebar dapat diubah menjadi drawer atau menu navigasi yang dapat dibuka dan ditutup.

---

# 5. DATABASE DESIGN

## 5.1 Database Overview

Database menggunakan PostgreSQL dengan dua tabel utama:

1. users
2. tasks

## 5.2 Table: users

| Column | Type | Constraint |
|---|---|---|
| id | SERIAL | Primary Key |
| name | VARCHAR(100) | NOT NULL |
| email | VARCHAR(150) | UNIQUE, NOT NULL |
| password_hash | VARCHAR(255) | NOT NULL |
| role | VARCHAR(20) | NOT NULL |
| created_at | TIMESTAMP | NOT NULL |
| updated_at | TIMESTAMP | NOT NULL |

Role:
- admin
- user

## 5.3 Table: tasks

| Column | Type | Constraint |
|---|---|---|
| id | SERIAL | Primary Key |
| title | VARCHAR(200) | NOT NULL |
| description | TEXT | NULL |
| status | VARCHAR(20) | NOT NULL |
| deadline | DATE | NOT NULL |
| assignee_id | INTEGER | Foreign Key |
| created_at | TIMESTAMP | NOT NULL |
| updated_at | TIMESTAMP | NOT NULL |

Foreign key:

tasks.assignee_id references users.id.

## 5.4 Entity Relationship Diagram

Relationship:

```text
+----------------------+
|        USERS         |
+----------------------+
| id (PK)              |
| name                 |
| email                |
| password_hash        |
| role                 |
| created_at           |
| updated_at           |
+----------------------+
           |
           | 1
           |
           | N
+----------------------+
|        TASKS         |
+----------------------+
| id (PK)              |
| title                |
| description          |
| status               |
| deadline             |
| assignee_id (FK)     |
| created_at           |
| updated_at           |
+----------------------+
```

One user can be assigned to multiple tasks.

One task must have exactly one assignee.

## 5.5 Database Rules

- Email must be unique.
- Task title cannot be empty.
- Status must be one of the three supported values.
- Assignee must reference an existing user.
- Deleting a user who is still assigned to tasks must be restricted.
- Deleting a task must not delete its associated user.
- Created At and Updated At must be generated automatically.

---

# 6. REST API SPECIFICATION

Base URL:

`http://localhost:8000/api/v1`

All protected endpoints require:

```http
Authorization: Bearer <access_token>
```

## 6.1 Authentication Endpoints

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | /auth/login | Login | No |
| GET | /auth/me | Current user | Yes |

## 6.2 User Endpoints

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | /users | Get user list | Yes |
| GET | /users/{id} | Get user detail | Yes |

User list response:

```json
[
  {
    "id": 1,
    "name": "Administrator",
    "email": "admin@example.com"
  },
  {
    "id": 2,
    "name": "John Doe",
    "email": "john@example.com"
  }
]
```

Password hash must never be included in API responses.

## 6.3 Task Endpoints

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | /tasks | Get all tasks | Yes |
| GET | /tasks/{id} | Get task detail | Yes |
| POST | /tasks | Create task | Yes |
| PUT | /tasks/{id} | Update task | Yes |
| PATCH | /tasks/{id}/status | Update status | Yes |
| DELETE | /tasks/{id} | Delete task | Yes |

### Get All Tasks

`GET /api/v1/tasks`

Optional query parameters:

- search
- status
- assignee_id
- page
- limit

Example:

`GET /api/v1/tasks?status=todo&page=1&limit=10`

Response:

```json
{
  "items": [
    {
      "id": 1,
      "title": "Create Landing Page",
      "description": "Build company landing page",
      "status": "todo",
      "deadline": "2027-01-10",
      "assignee": {
        "id": 2,
        "name": "John Doe"
      },
      "created_at": "2026-12-30T10:00:00",
      "updated_at": "2026-12-30T10:00:00"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10,
  "total_pages": 1
}
```

### Create Task

`POST /api/v1/tasks`

Request:

```json
{
  "title": "Create Landing Page",
  "description": "Build company landing page",
  "status": "todo",
  "deadline": "2027-01-10",
  "assignee_id": 2
}
```

Response:

```json
{
  "message": "Task created successfully",
  "data": {
    "id": 1,
    "title": "Create Landing Page",
    "description": "Build company landing page",
    "status": "todo",
    "deadline": "2027-01-10",
    "assignee": {
      "id": 2,
      "name": "John Doe"
    }
  }
}
```

### Update Task

`PUT /api/v1/tasks/{id}`

Request:

```json
{
  "title": "Update Landing Page",
  "description": "Update the landing page design",
  "status": "in_progress",
  "deadline": "2027-01-15",
  "assignee_id": 2
}
```

### Update Status

`PATCH /api/v1/tasks/{id}/status`

Request:

```json
{
  "status": "done"
}
```

### Delete Task

`DELETE /api/v1/tasks/{id}`

Response:

```json
{
  "message": "Task deleted successfully"
}
```

## 6.4 API Error Handling

Gunakan HTTP status code yang sesuai.

| Status Code | Description |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource not found |
| 422 | Validation error |
| 500 | Internal server error |

Contoh error:

```json
{
  "detail": "Task not found"
}
```

---

# 7. BACKEND PROJECT STRUCTURE

Gunakan struktur modular yang sederhana dan tidak berlebihan.

```text
backend/
│
├── app/
│   ├── main.py
│   ├── database.py
│   ├── dependencies.py
│   │
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py
│   │   └── task.py
│   │
│   ├── schemas/
│   │   ├── auth.py
│   │   ├── user.py
│   │   └── task.py
│   │
│   ├── routers/
│   │   ├── auth.py
│   │   ├── users.py
│   │   └── tasks.py
│   │
│   ├── services/
│   │   ├── auth_service.py
│   │   └── task_service.py
│   │
│   └── core/
│       ├── config.py
│       └── security.py
│
├── alembic/
├── tests/
├── .env.example
├── requirements.txt
└── README.md
```

Responsibilities:

- models: SQLAlchemy database models.
- schemas: Pydantic validation schemas.
- routers: API endpoints.
- services: business logic.
- core: configuration dan security.
- database: database connection.
- dependencies: reusable dependencies seperti database session dan authentication.

Tidak perlu menerapkan repository pattern atau clean architecture yang terlalu kompleks untuk project ini.

---

# 8. FRONTEND PROJECT STRUCTURE

Gunakan Next.js App Router.

```text
frontend/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   │
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   │
│   │   ├── tasks/
│   │   │   └── page.tsx
│   │   │
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   │
│   ├── components/
│   │   ├── layout/
│   │   ├── dashboard/
│   │   ├── tasks/
│   │   └── ui/
│   │
│   ├── services/
│   │   ├── api.ts
│   │   ├── auth.service.ts
│   │   ├── task.service.ts
│   │   └── user.service.ts
│   │
│   ├── hooks/
│   ├── types/
│   ├── lib/
│   └── utils/
│
├── .env.local.example
├── package.json
└── README.md
```

Responsibilities:

- app: application routes.
- components: reusable UI components.
- services: API communication.
- hooks: reusable React hooks.
- types: TypeScript interfaces.
- lib: shared configurations.
- utils: helper functions.

---

# 9. SECURITY REQUIREMENTS

1. Password wajib disimpan menggunakan secure hashing.
2. JWT harus memiliki expiration time.
3. Backend harus memvalidasi JWT pada setiap protected endpoint.
4. Secret key disimpan melalui environment variable.
5. Database credentials tidak boleh ditulis langsung dalam source code.
6. CORS hanya mengizinkan frontend origin yang diperlukan.
7. Validasi data harus dilakukan pada backend.
8. User tidak boleh menerima password_hash melalui API.
9. Frontend harus menangani expired token.
10. Gunakan HTTPS ketika aplikasi di-deploy ke production.

Untuk penyimpanan token, prioritaskan HttpOnly Secure Cookie jika memungkinkan. Jika menggunakan pendekatan cookie, implementasikan perlindungan CSRF yang sesuai.

---

# 10. VALIDATION REQUIREMENTS

## Authentication

- Email wajib diisi.
- Password wajib diisi.
- Kredensial tidak valid harus menghasilkan error.
- Token expired harus ditolak.

## Task

- Title tidak boleh kosong.
- Title maksimal 200 karakter.
- Description boleh kosong.
- Status hanya boleh Todo, In Progress, atau Done.
- Deadline harus berupa tanggal valid.
- Assignee ID harus tersedia di database.
- Task yang tidak ditemukan harus menghasilkan 404.

---

# 11. TESTING REQUIREMENTS

## 11.1 Backend Testing

Gunakan Pytest dan FastAPI TestClient.

Test cases:

| Test | Expected Result |
|---|---|
| Login valid | Success |
| Login invalid | Unauthorized |
| Access protected endpoint without token | Unauthorized |
| Get users | Return user list |
| Get tasks | Return task list |
| Create valid task | Task created |
| Create task with invalid data | Validation error |
| Update task | Task updated |
| Update task status | Status updated |
| Delete task | Task deleted |
| Get nonexistent task | 404 |

## 11.2 Frontend Testing

Minimal lakukan manual testing:

- Login berhasil.
- Login gagal.
- Dashboard dapat menampilkan data.
- Task list dapat ditampilkan.
- Create task berjalan.
- Edit task berjalan.
- Delete task berjalan.
- Status task dapat diubah.
- Assignee dropdown mengambil data dari API.
- Logout berjalan.
- Responsive layout berfungsi.

## 11.3 Integration Testing

Pastikan frontend benar-benar menggunakan backend API dan seluruh perubahan data tersimpan pada PostgreSQL.

Jangan menggunakan mock data sebagai pengganti integrasi database pada versi final.

---

# 12. API DOCUMENTATION

Dokumentasi API menggunakan Postman.

Deliverables:

1. Postman Collection.
2. Contoh request.
3. Contoh response.
4. HTTP method dan endpoint.
5. Authentication configuration.
6. Environment variables.

Postman collection minimal memiliki folder:

```text
Task Management API
│
├── Authentication
│   ├── Login
│   └── Get Current User
│
├── Users
│   ├── Get Users
│   └── Get User Detail
│
└── Tasks
    ├── Get Tasks
    ├── Get Task Detail
    ├── Create Task
    ├── Update Task
    ├── Update Task Status
    └── Delete Task
```

Gunakan Postman environment untuk:

- base_url
- access_token

Token hasil login sebaiknya disimpan otomatis melalui Postman test script agar pengujian endpoint lebih mudah.

---

# 13. ERD DOCUMENTATION

ERD dibuat menggunakan dbdiagram.io atau draw.io.

ERD harus memperlihatkan:

- Tabel users.
- Tabel tasks.
- Primary key.
- Foreign key.
- Relasi one-to-many.

Export ERD dalam format PDF, PNG, atau JPG.

ERD harus sesuai dengan implementasi database PostgreSQL.

---

# 14. AI CHATBOT — OPTIONAL PHASE

## 14.1 Overview

AI Chatbot merupakan fitur tambahan yang dikembangkan setelah seluruh fitur utama selesai.

Fitur ini tidak termasuk dalam MVP dan tidak boleh menghambat penyelesaian technical test.

## 14.2 Planned Capabilities

Chatbot direncanakan dapat menjawab pertanyaan terkait task, misalnya:

- Tampilkan semua task yang statusnya belum selesai.
- Berapa jumlah task yang sudah selesai?
- Tugas apa saja yang deadlinenya hari ini?
- Siapa assignee dari task tertentu?

## 14.3 Implementation Direction

Rencana implementasi:

1. User mengirim pertanyaan melalui chat interface.
2. Frontend mengirim pertanyaan ke backend.
3. Backend memproses pertanyaan menggunakan LLM.
4. Backend mengambil data task yang relevan dari PostgreSQL.
5. Backend menyusun jawaban berdasarkan data aktual.
6. Jawaban dikirim kembali ke frontend.

LLM dapat menggunakan OpenAI, Gemini, atau model open-source.

Chatbot harus menggunakan data aplikasi yang aktual dan tidak boleh mengarang informasi task.

## 14.4 Priority

**Out of Scope untuk MVP.**

Implementasikan hanya ketika seluruh acceptance criteria core application telah terpenuhi.

---

# 15. NON-FUNCTIONAL REQUIREMENTS

## Performance

- API harus memberikan response secara wajar untuk penggunaan aplikasi sederhana.
- Gunakan pagination pada daftar task.
- Hindari query database yang tidak diperlukan.
- Gunakan loading indicator saat frontend menunggu API.

## Maintainability

- Gunakan struktur folder modular.
- Pisahkan UI, business logic, dan API communication.
- Gunakan TypeScript.
- Gunakan Pydantic schemas.
- Hindari duplikasi kode.

## Reliability

- Error API harus ditangani dengan baik.
- Database connection harus dikelola menggunakan session.
- Aplikasi harus dapat berjalan kembali setelah restart tanpa kehilangan data.

## Usability

- UI mudah dipahami.
- Form memiliki validasi.
- Tombol memiliki fungsi yang jelas.
- Terdapat feedback ketika operasi berhasil atau gagal.

---

# 16. DEVELOPMENT PHASES

Pengembangan dilakukan secara bertahap agar setiap bagian dapat diuji sebelum melanjutkan ke bagian berikutnya.

## Phase 1 — Project Setup

Tasks:

- Setup repository.
- Setup Next.js.
- Setup FastAPI.
- Setup PostgreSQL.
- Setup environment variables.
- Setup SQLAlchemy.
- Setup Alembic.
- Pastikan frontend dan backend dapat dijalankan.

Output: Development environment siap.

## Phase 2 — Database & Backend

Tasks:

- Membuat database schema.
- Membuat user model.
- Membuat task model.
- Membuat database migration.
- Membuat seed data.
- Membuat login endpoint.
- Implementasi JWT.
- Membuat user endpoints.
- Membuat task CRUD endpoints.
- Implementasi validasi.

Output: Backend API dapat diuji melalui Swagger UI.

## Phase 3 — Frontend Development

Tasks:

- Membuat login page.
- Membuat dashboard layout.
- Membuat sidebar.
- Membuat dashboard summary.
- Membuat task list.
- Membuat create task form.
- Membuat edit task form.
- Membuat delete confirmation.
- Membuat status update component.
- Membuat assignee dropdown.

Output: Seluruh halaman utama selesai.

## Phase 4 — Frontend & Backend Integration

Tasks:

- Integrasi authentication.
- Integrasi user API.
- Integrasi task API.
- Integrasi dashboard data.
- Implementasi error handling.
- Implementasi loading states.
- Implementasi logout.

Output: Aplikasi full-stack berfungsi.

## Phase 5 — Testing & Documentation

Tasks:

- Test authentication.
- Test CRUD.
- Test database persistence.
- Test API melalui Postman.
- Membuat Postman Collection.
- Membuat ERD.
- Menyusun README.
- Melakukan final review.

Output: Core application siap dikumpulkan.

## Phase 6 — Optional AI Chatbot

Dikerjakan setelah seluruh phase sebelumnya selesai.

---

# 17. ACCEPTANCE CRITERIA

Project dinyatakan selesai apabila memenuhi seluruh kriteria berikut.

## Authentication

- [ ] User dapat login.
- [ ] Kredensial tidak valid ditolak.
- [ ] JWT berhasil dibuat.
- [ ] Protected endpoint membutuhkan token.
- [ ] User dapat logout.

## Task Management

- [ ] User dapat melihat seluruh task.
- [ ] User dapat membuat task.
- [ ] User dapat mengedit task.
- [ ] User dapat menghapus task.
- [ ] User dapat mengubah status.
- [ ] User dapat memilih assignee.

## Database

- [ ] PostgreSQL digunakan sebagai database utama.
- [ ] Tabel users tersedia.
- [ ] Tabel tasks tersedia.
- [ ] Foreign key assignee berfungsi.
- [ ] Data tetap tersedia setelah aplikasi direstart.

## Frontend

- [ ] Login page tersedia.
- [ ] Dashboard tersedia.
- [ ] Task list tersedia.
- [ ] Create/Edit form tersedia.
- [ ] Delete confirmation tersedia.
- [ ] UI responsive.
- [ ] Loading dan error state tersedia.

## Backend

- [ ] REST API tersedia.
- [ ] CRUD endpoint berfungsi.
- [ ] JWT authentication berjalan.
- [ ] User endpoint berjalan.
- [ ] Validation berjalan.
- [ ] API dapat diakses melalui Swagger UI.

## Documentation

- [ ] README tersedia.
- [ ] Postman Collection tersedia.
- [ ] Contoh request dan response tersedia.
- [ ] ERD tersedia.
- [ ] Instruksi instalasi dan menjalankan aplikasi tersedia.

AI Chatbot bukan bagian dari acceptance criteria MVP.

---

# 18. PROJECT DELIVERABLES

Struktur akhir repository:

```text
task-management-app/
│
├── frontend/
│
├── backend/
│
├── documentation/
│   ├── postman_collection.json
│   ├── postman_environment.json
│   └── erd.png
│
├── README.md
└── .gitignore
```

Deliverables yang wajib disiapkan:

| Deliverable | Format |
|---|---|
| Frontend source code | Next.js |
| Backend source code | Python FastAPI |
| Database | PostgreSQL |
| API documentation | Postman Collection |
| ERD | PDF / PNG / JPG |
| Project instructions | README.md |

README minimal mencakup:

1. Project overview.
2. Technology stack.
3. Prerequisites.
4. Installation instructions.
5. Environment configuration.
6. Database setup.
7. Database migration.
8. Seed data instructions.
9. How to run backend.
10. How to run frontend.
11. Default login credentials.
12. API documentation location.

---

# 19. IMPLEMENTATION GUIDELINES FOR AI CODING ASSISTANT

Bagian ini menjadi instruksi tambahan ketika PRD diberikan kepada AI Coding Assistant.

## General Instructions

1. Implementasikan aplikasi berdasarkan PRD ini.
2. Jangan mengubah technology stack yang sudah ditentukan.
3. Gunakan Next.js App Router dengan TypeScript.
4. Gunakan FastAPI sebagai backend.
5. Gunakan PostgreSQL sebagai database utama.
6. Gunakan SQLAlchemy untuk database interaction.
7. Pastikan semua fitur utama benar-benar berfungsi.
8. Jangan menggunakan mock data untuk menggantikan database pada implementasi final.
9. Jangan membuat arsitektur yang terlalu kompleks.
10. Prioritaskan kode yang mudah dipahami dan dipelihara.

## Development Strategy

Kerjakan project secara bertahap.

Jangan langsung mengimplementasikan seluruh fitur dalam satu proses tanpa validasi.

Urutan pengerjaan:

1. Setup project.
2. Database implementation.
3. Backend API.
4. Backend testing.
5. Frontend implementation.
6. Frontend-backend integration.
7. Full application testing.
8. Documentation.

Setiap phase harus dapat dijalankan dan diverifikasi sebelum melanjutkan ke phase berikutnya.

## Code Quality

- Gunakan penamaan variabel dan fungsi yang jelas.
- Hindari duplikasi kode.
- Gunakan reusable components.
- Pisahkan business logic.
- Implementasikan error handling.
- Gunakan environment variables.
- Jangan hardcode database credentials atau JWT secret.
- Jangan mengimplementasikan fitur di luar kebutuhan tanpa alasan yang jelas.

## Important Scope Restrictions

Untuk versi MVP:

- Tidak perlu registrasi user.
- Tidak perlu fitur forgot password.
- Tidak perlu email notification.
- Tidak perlu file attachment.
- Tidak perlu real-time collaboration.
- Tidak perlu AI Chatbot.
- Tidak perlu deployment cloud.
- Tidak perlu fitur manajemen user yang kompleks.

Fokus pada penyelesaian seluruh fitur wajib technical test.

---

# 20. FINAL PROJECT DEFINITION

Project ini merupakan aplikasi Task Management sederhana dengan arsitektur full-stack yang memisahkan frontend, backend, dan database.

Frontend menggunakan Next.js dan TypeScript, backend menggunakan Python FastAPI, sedangkan PostgreSQL digunakan sebagai penyimpanan data utama.

Fokus pengembangan adalah menghasilkan aplikasi yang berfungsi dengan baik, memiliki autentikasi JWT, CRUD task lengkap, relasi assignee, REST API yang terdokumentasi, dan ERD yang sesuai implementasi.

AI Chatbot merupakan fitur tambahan yang hanya akan dikembangkan setelah seluruh kebutuhan utama selesai.

**Primary Goal:** Deliver a complete, functional, maintainable, and well-documented Task Management Application that satisfies all requirements of the Software Developer Intern Technical Test.