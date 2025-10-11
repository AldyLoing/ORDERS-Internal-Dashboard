# 📦 Project Structure - ORDERS Dashboard

## Overview

```
E:\Orders\
├── backend/                    # Django Backend
├── frontend/                   # Next.js Frontend
├── scripts/                    # PowerShell automation scripts
├── README.md                   # Main documentation
├── QUICKSTART.md              # Quick start guide
├── API_DOCS.md                # API documentation
└── .gitignore                 # Git ignore rules
```

---

## 🐍 Backend Structure (Django)

```
backend/
├── orders_backend/            # Django project config
│   ├── __init__.py
│   ├── settings.py           # Main settings
│   ├── urls.py               # Root URL config
│   ├── wsgi.py               # WSGI entry point
│   └── asgi.py               # ASGI entry point
│
├── core/                      # Core app (models & business logic)
│   ├── __init__.py
│   ├── models.py             # Data models (Member, Project, Payout, etc)
│   ├── admin.py              # Django admin config
│   ├── services.py           # Business logic (calculate_payout, etc)
│   ├── tests.py              # Unit tests
│   └── apps.py
│
├── api/                       # REST API app
│   ├── __init__.py
│   ├── serializers.py        # DRF serializers
│   ├── views.py              # API viewsets & endpoints
│   ├── urls.py               # API URL routing
│   └── apps.py
│
├── manage.py                  # Django management script
├── requirements.txt           # Python dependencies
├── requirements-dev.txt       # Dev dependencies (pytest, etc)
├── pytest.ini                 # Pytest configuration
├── .env.example               # Example environment variables
├── .env                       # Actual env vars (not in git)
└── db.sqlite3                 # SQLite database (dev only)
```

### Key Files

**`core/models.py`**
- `Member`: Anggota tim (name, email, roles, badges)
- `Project`: Proyek (title, client, value, status, deadline)
- `ProjectMember`: Relasi many-to-many antara Project & Member (role, weight)
- `Payout`: Pembagian hasil (total, fee, net)
- `PayoutLine`: Detail pembagian per anggota
- `Transaction`: Transaksi kas ORDERS (in/out)
- `AuditLog`: Audit trail untuk perubahan data

**`core/services.py`**
- `calculate_payout()`: Fungsi kalkulasi pembagian otomatis
- `validate_project_members()`: Validasi data members
- `calculate_kas_balance()`: Hitung saldo kas

**`api/views.py`**
- `MemberViewSet`: CRUD members + profile endpoint
- `ProjectViewSet`: CRUD projects + generate_payout endpoint
- `PayoutViewSet`: Read payouts + export endpoint
- `TransactionViewSet`: CRUD transactions
- `DashboardViewSet`: Dashboard summary endpoint

---

## ⚛️ Frontend Structure (Next.js)

```
frontend/
├── src/
│   ├── components/           # React components
│   │   ├── Layout.tsx       # Main layout wrapper
│   │   ├── Navbar.tsx       # Navigation bar
│   │   └── StatCard.tsx     # Stat card component
│   │
│   ├── pages/               # Next.js pages (routing)
│   │   ├── _app.tsx        # App wrapper
│   │   ├── index.tsx       # Dashboard page (/)
│   │   ├── projects/
│   │   │   └── index.tsx   # Projects list (/projects)
│   │   ├── members/
│   │   │   └── index.tsx   # Members list (/members)
│   │   └── finance/
│   │       └── index.tsx   # Finance page (/finance)
│   │
│   ├── lib/                 # Utilities & helpers
│   │   ├── api.ts          # API client (axios)
│   │   └── utils.ts        # Helper functions (formatRupiah, etc)
│   │
│   ├── types/              # TypeScript type definitions
│   │   └── index.ts       # All interfaces & types
│   │
│   └── styles/            # Global styles
│       └── globals.css    # Tailwind CSS + custom styles
│
├── public/                 # Static assets (if any)
├── package.json           # Node dependencies & scripts
├── tsconfig.json          # TypeScript config
├── tailwind.config.js     # Tailwind CSS config
├── postcss.config.js      # PostCSS config
├── next.config.js         # Next.js config
├── .env.example           # Example env vars
├── .env.local             # Actual env vars (not in git)
└── .gitignore             # Git ignore
```

### Key Files

**`src/lib/api.ts`**
- `ApiClient` class dengan methods untuk semua endpoints:
  - `getDashboardSummary()`
  - `getProjects()`, `createProject()`, `generatePayout()`
  - `getMembers()`, `getMemberProfile()`
  - `getTransactions()`, `createTransaction()`

**`src/lib/utils.ts`**
- `formatRupiah()`: Format angka ke Rupiah
- `formatDate()`, `formatDateShort()`: Format tanggal
- `getStatusColor()`, `getStatusLabel()`: Mapping status
- `getInitials()`: Get initials dari nama

**`src/types/index.ts`**
- TypeScript interfaces untuk semua data types:
  - `Member`, `Project`, `Payout`, `Transaction`, dll.

**`src/pages/index.tsx`**
- Dashboard utama: stats, top contributors, recent payouts

---

## 🛠️ Scripts

```
scripts/
├── setup.ps1              # First-time setup (install all deps)
├── dev-backend.ps1       # Run backend dev server
├── dev-frontend.ps1      # Run frontend dev server
└── test.ps1              # Run all tests
```

### Usage

```powershell
# First time setup
.\scripts\setup.ps1

# Daily development
.\scripts\dev-backend.ps1      # Terminal 1
.\scripts\dev-frontend.ps1     # Terminal 2

# Run tests
.\scripts\test.ps1
```

---

## 🗄️ Database Schema

### ER Diagram (Simplified)

```
Member
  ├─── ProjectMember ───┤
  │                     │
  └─── PayoutLine       │
                        │
                    Project
                        │
                    Payout
                        │
                    PayoutLine
                        │
                  Transaction
```

### Relationships

- **Member** 1:N **ProjectMember** (satu member bisa di banyak project)
- **Project** 1:N **ProjectMember** (satu project punya banyak members)
- **Project** 1:N **Payout** (satu project bisa punya multiple payouts)
- **Payout** 1:N **PayoutLine** (satu payout punya multiple lines)
- **Member** 1:N **PayoutLine** (satu member terima banyak payout)
- **Payout** 1:N **Transaction** (payout bisa generate transaction)

---

## 🔐 Configuration Files

### Backend

**`.env`** (from `.env.example`)
```env
SECRET_KEY=your-secret-key
DEBUG=True
DATABASE_URL=sqlite:///db.sqlite3
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
REDIS_URL=redis://localhost:6379/0
FRONTEND_URL=http://localhost:3000
```

### Frontend

**`.env.local`** (from `.env.example`)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

---

## 📝 Code Conventions

### Backend (Python)

- Follow PEP 8
- Use snake_case for variables & functions
- Use PascalCase for classes
- Docstrings for all public functions
- Type hints where applicable

### Frontend (TypeScript)

- Use camelCase for variables & functions
- Use PascalCase for components & types
- Functional components with hooks
- TypeScript strict mode
- Tailwind CSS for styling

---

## 🧪 Testing

### Backend Tests

Located in `backend/core/tests.py`:
- `TestCalculatePayout`: Unit tests untuk kalkulasi pembagian
- `TestValidateProjectMembers`: Validasi data members
- `TestCalculateKasBalance`: Hitung saldo kas

Run tests:
```powershell
cd backend
.\venv\Scripts\Activate.ps1
python manage.py test
```

### Frontend Tests

*To be implemented*

Suggested:
- Jest + React Testing Library
- E2E tests dengan Playwright/Cypress

---

## 📦 Dependencies

### Backend (Python)

| Package | Version | Purpose |
|---------|---------|---------|
| Django | 5.0.1 | Web framework |
| djangorestframework | 3.14.0 | REST API |
| django-cors-headers | 4.3.1 | CORS support |
| django-allauth | 0.61.1 | Authentication |
| psycopg2-binary | 2.9.9 | PostgreSQL adapter |
| celery | 5.3.6 | Task queue |
| redis | 5.0.1 | Cache & broker |
| reportlab | 4.1.0 | PDF generation |
| openpyxl | 3.1.2 | Excel export |

### Frontend (Node.js)

| Package | Version | Purpose |
|---------|---------|---------|
| next | 14.1.0 | React framework |
| react | 18.2.0 | UI library |
| typescript | 5.x | Type safety |
| tailwindcss | 3.4.1 | CSS framework |
| axios | 1.6.5 | HTTP client |

---

## 🚀 Build & Deployment

### Backend (Production)

```bash
# Install dependencies
pip install -r requirements.txt

# Set production env vars
export DEBUG=False
export SECRET_KEY=...
export DATABASE_URL=postgresql://...

# Collect static files
python manage.py collectstatic --noinput

# Run migrations
python manage.py migrate

# Start with gunicorn
gunicorn orders_backend.wsgi:application --bind 0.0.0.0:8000
```

### Frontend (Production)

```bash
# Install dependencies
npm install

# Build
npm run build

# Start production server
npm start
```

**Recommended hosting:**
- Backend: Railway / Heroku / DigitalOcean
- Frontend: Vercel / Netlify
- Database: Railway Postgres / Supabase

---

## 🔄 Git Workflow

```bash
# Clone repository
git clone <repo-url>
cd Orders

# Create feature branch
git checkout -b feature/new-feature

# Make changes & commit
git add .
git commit -m "Add new feature"

# Push to remote
git push origin feature/new-feature

# Create Pull Request on GitHub
```

---

**Last updated:** 2025-01-11
