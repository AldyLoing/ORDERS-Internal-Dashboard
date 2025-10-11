# 🧠 ORDERS Internal Dashboard

Sistem internal berbasis web untuk mengelola seluruh aktivitas ORDERS — mulai dari proyek, keuangan, pembagian hasil, hingga riwayat kontribusi anggota.

## 📋 Fitur Utama

✅ **Dashboard Real-time** - Saldo kas, proyek aktif, top contributors  
✅ **Manajemen Proyek** - Tambah proyek, assign anggota, bobot kontribusi  
✅ **Kalkulasi Otomatis** - Pembagian hasil berdasarkan bobot (fee 10% untuk kas)  
✅ **Riwayat Lengkap** - Track semua proyek & pendapatan per anggota  
✅ **API RESTful** - Backend Django + DRF  
✅ **UI Modern** - Next.js + Tailwind CSS  

## 🛠️ Tech Stack

| Komponen | Teknologi |
|----------|-----------|
| Backend | Django 5.0 + Django REST Framework |
| Frontend | Next.js 14 + React + TypeScript |
| UI Framework | Tailwind CSS |
| Database | SQLite (dev) / PostgreSQL (prod) |
| Auth | Django Allauth + Google OAuth |
| Task Queue | Celery + Redis |
| Export | reportlab (PDF), openpyxl (Excel) |

## 📁 Struktur Project

```
E:\Orders\
├── backend\
│   ├── orders_backend\      # Django settings & config
│   ├── core\                # Models (Member, Project, Payout, dll)
│   ├── api\                 # DRF endpoints & serializers
│   ├── manage.py
│   └── requirements.txt
└── frontend\
    ├── src\
    │   ├── components\      # React components
    │   ├── pages\           # Next.js pages
    │   ├── lib\             # API client & utilities
    │   ├── types\           # TypeScript types
    │   └── styles\          # Global CSS
    └── package.json
```

---

## 🚀 Setup & Instalasi

### Prerequisites

- Python 3.10+ ([Download](https://www.python.org/downloads/))
- Node.js 18+ ([Download](https://nodejs.org/))
- Git ([Download](https://git-scm.com/))
- (Opsional) PostgreSQL untuk production

---

### 🐍 Backend Setup (Django)

#### 1. Buka PowerShell dan masuk ke direktori backend

```powershell
cd E:\Orders\backend
```

#### 2. Buat virtual environment

```powershell
python -m venv venv
```

#### 3. Aktifkan virtual environment

```powershell
.\venv\Scripts\Activate.ps1
```

**Jika ada error "execution policy"**, jalankan dulu:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

#### 4. Install dependencies

```powershell
pip install --upgrade pip
pip install -r requirements.txt
```

#### 5. Setup environment variables

```powershell
# Copy file .env.example menjadi .env
Copy-Item .env.example .env

# Edit .env dengan Notepad (opsional, ganti SECRET_KEY untuk production)
notepad .env
```

#### 6. Jalankan migrations untuk membuat database

```powershell
python manage.py makemigrations
python manage.py migrate
```

#### 7. Buat superuser untuk admin panel

```powershell
python manage.py createsuperuser
```

Masukkan username, email (opsional), dan password.

#### 8. Jalankan development server

```powershell
python manage.py runserver
```

Backend akan berjalan di: **http://localhost:8000**

✅ **Test backend**: Buka http://localhost:8000/admin (login dengan superuser yang dibuat)

---

### ⚛️ Frontend Setup (Next.js)

#### 1. Buka PowerShell terminal baru (biarkan backend tetap running)

```powershell
cd E:\Orders\frontend
```

#### 2. Install dependencies

```powershell
npm install
```

#### 3. Setup environment variables

```powershell
# Copy .env.example menjadi .env.local
Copy-Item .env.example .env.local

# File ini sudah berisi:
# NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

#### 4. Jalankan development server

```powershell
npm run dev
```

Frontend akan berjalan di: **http://localhost:3000**

✅ **Test frontend**: Buka http://localhost:3000

---

## 🧪 Testing

### Backend Tests (Unit tests untuk kalkulasi pembagian)

```powershell
cd E:\Orders\backend
.\venv\Scripts\Activate.ps1
python manage.py test core.tests
```

### Frontend (Belum ada tests, bisa ditambahkan nanti)

```powershell
cd E:\Orders\frontend
npm run lint
```

---

## 📊 Seed Data (Opsional - Data Contoh)

Untuk mencoba fitur dengan data dummy:

```powershell
cd E:\Orders\backend
.\venv\Scripts\Activate.ps1
python manage.py shell
```

Kemudian di Python shell:

```python
from core.models import Member, Project, ProjectMember

# Buat beberapa member
aldy = Member.objects.create(name="Aldy Loing", email="aldy@orders.com", roles=["leader", "developer"])
kevin = Member.objects.create(name="Kevin Pesik", email="kevin@orders.com", roles=["developer"])
owen = Member.objects.create(name="Owen Kalumata", email="owen@orders.com", roles=["designer"])

# Buat proyek contoh
project = Project.objects.create(
    title="Website KarWanua",
    client="Pemkab Minahasa",
    value_total=8000000,
    status="running",
    period="Q1 2025",
    created_by=aldy
)

# Assign members ke proyek
ProjectMember.objects.create(project=project, member=aldy, role="Lead Developer", weight=1.0)
ProjectMember.objects.create(project=project, member=kevin, role="Backend Developer", weight=1.0)
ProjectMember.objects.create(project=project, member=owen, role="UI/UX Designer", weight=0.75)

print("✅ Data seed berhasil!")
exit()
```

Refresh dashboard di http://localhost:3000 untuk melihat data baru.

---

## 🔑 API Endpoints

Base URL: `http://localhost:8000/api`

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/dashboard/summary/` | Ringkasan dashboard |
| GET | `/members/` | List semua member |
| GET | `/members/{id}/profile/` | Profil detail member |
| POST | `/members/` | Tambah member baru |
| GET | `/projects/` | List proyek (filter: ?status=running) |
| POST | `/projects/` | Tambah proyek baru |
| GET | `/projects/{id}/` | Detail proyek |
| POST | `/projects/{id}/generate_payout/` | Generate pembagian hasil |
| GET | `/payouts/` | List pembagian hasil |
| GET | `/payouts/{id}/export/?format=pdf` | Export payout |
| GET | `/transactions/` | List transaksi kas |
| POST | `/transactions/` | Tambah transaksi |

**Authentication**: Saat ini menggunakan SessionAuthentication (login via /admin). Untuk production, gunakan Token/JWT.

---

## 📦 Deployment

### Backend (Railway / Heroku)

1. **Push ke Git repository**

```powershell
cd E:\Orders
git init
git add .
git commit -m "Initial commit"
```

2. **Deploy ke Railway**:
   - Buat akun di [Railway](https://railway.app)
   - New Project → Deploy from GitHub
   - Tambahkan PostgreSQL database
   - Set environment variables (SECRET_KEY, DATABASE_URL, dll)

3. **Run migrations di Railway**:

```bash
python manage.py migrate
python manage.py createsuperuser
```

### Frontend (Vercel)

1. **Push ke GitHub** (jika belum)

2. **Deploy ke Vercel**:
   - Buka [Vercel](https://vercel.com)
   - Import repository
   - Framework: Next.js
   - Root Directory: `frontend`
   - Environment variable: `NEXT_PUBLIC_API_URL=https://your-backend.railway.app/api`

---

## 🔐 Security Checklist (Production)

- [ ] Ganti `SECRET_KEY` di `.env`
- [ ] Set `DEBUG=False`
- [ ] Gunakan PostgreSQL (bukan SQLite)
- [ ] Enable HTTPS (Railway/Vercel otomatis)
- [ ] Set `ALLOWED_HOSTS` dengan domain production
- [ ] Aktifkan CORS hanya untuk frontend domain
- [ ] Backup database secara berkala
- [ ] Rate limiting untuk API endpoints

---

## 🎨 Contoh Kalkulasi Pembagian

**Proyek**: Website KarWanua  
**Total Nilai**: Rp 8.000.000  
**Fee Kas ORDERS (10%)**: Rp 800.000  
**Net untuk Dibagi**: Rp 7.200.000

**Members**:
- Aldy (weight 1.0) → Rp 2.618.182  
- Kevin (weight 1.0) → Rp 2.618.182  
- Owen (weight 0.75) → Rp 1.963.636  

**Total**: Rp 7.200.000 ✅

Perhitungan otomatis dengan fungsi `calculate_payout()` di `core/services.py`.

---

## 🐛 Troubleshooting

### Backend tidak bisa running

```powershell
# Pastikan virtual environment aktif
.\venv\Scripts\Activate.ps1

# Reinstall dependencies
pip install -r requirements.txt --force-reinstall

# Check error migrations
python manage.py migrate --run-syncdb
```

### Frontend error "Cannot find module"

```powershell
# Hapus node_modules dan reinstall
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

### Port sudah dipakai

**Backend (port 8000)**:

```powershell
# Cari process yang pakai port 8000
netstat -ano | findstr :8000

# Kill process (ganti <PID> dengan process ID)
taskkill /PID <PID> /F
```

**Frontend (port 3000)**:

```powershell
# Cari process yang pakai port 3000
netstat -ano | findstr :3000

# Kill process
taskkill /PID <PID> /F
```

---

## 📞 Kontak & Support

Untuk pertanyaan atau bantuan:

- **Tim Leader**: Aldy Loing
- **Project Manager**: [Nama PM]
- **Repository**: [Link GitHub jika ada]

---

## 📝 Roadmap / To-Do

**Phase 1 (MVP - Current)** ✅:
- [x] Django backend + models
- [x] DRF API endpoints
- [x] Next.js frontend + dashboard
- [x] Kalkulasi pembagian otomatis

**Phase 2 (Enhanced Features)**:
- [ ] Export PDF/XLSX (implementasi lengkap)
- [ ] Google OAuth integration
- [ ] Notifikasi Telegram/Discord
- [ ] Sync ke Google Sheets
- [ ] Upload file ke Google Drive

**Phase 3 (Advanced)**:
- [ ] Role-based permissions (Leader, PM, Finance)
- [ ] Audit trail lengkap
- [ ] Dashboard analytics (grafik)
- [ ] Mobile responsive improvement
- [ ] Dark mode

---

## 📄 License

Proprietary - Internal use only (ORDERS Team)

---

**🚀 Selamat mencoba! Jika ada pertanyaan, tanya di grup ORDERS.**
