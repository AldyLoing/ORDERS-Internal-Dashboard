# 🚀 Quick Start Guide - ORDERS Dashboard

Panduan cepat untuk memulai development dalam **5 menit**.

## ⚡ Super Quick Start

### 1️⃣ First Time Setup (Sekali saja)

Buka PowerShell di `E:\Orders` dan jalankan:

```powershell
.\scripts\setup.ps1
```

Script ini akan:
- ✅ Setup virtual environment Python
- ✅ Install semua dependencies (backend + frontend)
- ✅ Create .env files
- ✅ Run database migrations

### 2️⃣ Buat Admin User

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python manage.py createsuperuser
```

Masukkan:
- Username: `admin`
- Email: (boleh kosong, tekan Enter)
- Password: `admin123` (atau password pilihan Anda)
- Confirm password

### 3️⃣ Jalankan Backend (Terminal 1)

```powershell
.\scripts\dev-backend.ps1
```

✅ Backend running di **http://localhost:8000**

### 4️⃣ Jalankan Frontend (Terminal 2 - baru)

Buka PowerShell baru:

```powershell
cd E:\Orders
.\scripts\dev-frontend.ps1
```

✅ Frontend running di **http://localhost:3000**

---

## 🎯 Sekarang Apa?

### Buka Dashboard
1. Browser: http://localhost:3000
2. Lihat dashboard (kosong karena belum ada data)

### Buka Admin Panel
1. Browser: http://localhost:8000/admin
2. Login dengan admin user yang dibuat tadi
3. Tambahkan data Member & Project secara manual

### Atau Seed Data via Django Shell

```powershell
cd E:\Orders\backend
.\venv\Scripts\Activate.ps1
python manage.py shell
```

Copy-paste code ini:

```python
from core.models import Member, Project, ProjectMember

# Buat members
aldy = Member.objects.create(name="Aldy Loing", email="aldy@orders.com", roles=["leader", "developer"])
kevin = Member.objects.create(name="Kevin Pesik", email="kevin@orders.com", roles=["developer"])
owen = Member.objects.create(name="Owen Kalumata", email="owen@orders.com", roles=["designer"])

# Buat project
project = Project.objects.create(
    title="Website KarWanua",
    client="Pemkab Minahasa",
    value_total=8000000,
    status="running",
    period="Q1 2025",
    created_by=aldy
)

# Assign members
ProjectMember.objects.create(project=project, member=aldy, role="Lead Developer", weight=1.0)
ProjectMember.objects.create(project=project, member=kevin, role="Backend Developer", weight=1.0)
ProjectMember.objects.create(project=project, member=owen, role="Designer", weight=0.75)

print("✅ Data seed berhasil!")
exit()
```

Refresh http://localhost:3000 → Data muncul!

---

## 🧪 Test Kalkulasi Pembagian

### Via Django Shell

```powershell
cd E:\Orders\backend
.\venv\Scripts\Activate.ps1
python manage.py shell
```

```python
from core.services import calculate_payout

members = [
    {'id': 1, 'name': 'Aldy', 'weight': 1.0},
    {'id': 2, 'name': 'Kevin', 'weight': 1.0},
    {'id': 3, 'name': 'Owen', 'weight': 0.75}
]

result = calculate_payout(8000000, members, fee_percent=0.10)

print(f"Total: Rp {result['total_value']:,}")
print(f"Fee 10%: Rp {result['fee']:,}")
print(f"Net: Rp {result['net']:,}")
print("\nPembagian:")
for line in result['lines']:
    print(f"  {line['name']}: Rp {line['amount']:,}")
```

Output:
```
Total: Rp 8,000,000
Fee 10%: Rp 800,000
Net: Rp 7,200,000

Pembagian:
  Aldy: Rp 2,618,182
  Kevin: Rp 2,618,182
  Owen: Rp 1,963,636
```

### Via Unit Tests

```powershell
.\scripts\test.ps1
```

✅ Semua test harus pass!

---

## 📊 Generate Payout via API

### 1. Login ke Admin dulu
http://localhost:8000/admin (agar dapat session cookie)

### 2. Test API via curl/Postman

**GET Dashboard Summary**
```
GET http://localhost:8000/api/dashboard/summary/
```

**GET Projects**
```
GET http://localhost:8000/api/projects/
```

**Generate Payout untuk Project ID 1**
```
POST http://localhost:8000/api/projects/1/generate_payout/
Content-Type: application/json

{
  "total_amount": 8000000,
  "fee_percent": 0.10,
  "notes": "Pembayaran fase 1"
}
```

Response:
```json
{
  "id": 1,
  "project": {...},
  "total_amount": 8000000,
  "fee_amount": 800000,
  "net_amount": 7200000,
  "lines": [
    {"member": {"name": "Aldy"}, "amount": 2618182, ...},
    {"member": {"name": "Kevin"}, "amount": 2618182, ...},
    {"member": {"name": "Owen"}, "amount": 1963636, ...}
  ]
}
```

---

## 🛑 Stop Servers

- Backend: Tekan `Ctrl + C` di terminal backend
- Frontend: Tekan `Ctrl + C` di terminal frontend

---

## 🐛 Troubleshooting

### "Execution policy" error

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Port 8000/3000 sudah dipakai

```powershell
# Cari process
netstat -ano | findstr :8000

# Kill process (ganti <PID>)
taskkill /PID <PID> /F
```

### Backend error "No module named..."

```powershell
cd E:\Orders\backend
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt --force-reinstall
```

### Frontend error "Cannot find module"

```powershell
cd E:\Orders\frontend
Remove-Item -Recurse -Force node_modules
npm install
```

---

## ✅ Checklist Harian Development

- [ ] Aktifkan venv backend
- [ ] Run backend server (8000)
- [ ] Run frontend server (3000)
- [ ] Test di browser
- [ ] Commit changes ke git

---

## 🚀 Next Steps

Lihat [README.md](../README.md) untuk:
- ✅ Deployment ke production
- ✅ Integrasi Google OAuth
- ✅ Export PDF/Excel
- ✅ Notifikasi Telegram/Discord
- ✅ Sync ke Google Sheets

---

**Happy Coding! 🧠💻**
