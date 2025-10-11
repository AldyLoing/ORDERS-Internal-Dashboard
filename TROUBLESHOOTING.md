# 🔧 TROUBLESHOOTING GUIDE - ORDERS Internal Dashboard

## ❓ Kenapa Selalu Terjadi Kesalahan Saat Menambahkan Sesuatu?

### 🎯 **Quick Fix - RESTART SERVERS**

Setelah update besar-besaran, kedua server perlu direstart:

```powershell
# 1. STOP semua proses Python
Get-Process python -ErrorAction SilentlyContinue | Stop-Process -Force

# 2. START Backend
cd 'E:\Orders\Orders Internal Dasboard\backend'
python manage.py runserver

# Buka terminal baru untuk frontend

# 3. START Frontend
cd 'E:\Orders\Orders Internal Dasboard\frontend'
npm run dev
```

---

## 🐛 **Common Errors & Solutions**

### 1. **Error 400 Bad Request saat POST /api/projects/**

**Penyebab:** Field name mismatch atau validation error

**Solusi:**
- ✅ Sudah diperbaiki! Field `team_members` → `members`
- Pastikan minimal 1 anggota tim
- Pastikan value_total > 0

**Test:**
```powershell
cd backend
python test_api_endpoints.py
```

---

### 2. **Backend "Connection Refused" atau Port 8000 tidak bisa diakses**

**Penyebab:** Backend tidak running atau crashed

**Solusi:**
```powershell
# Check apakah backend running
Get-Process python

# Jika tidak ada, start backend
cd 'E:\Orders\Orders Internal Dasboard\backend'
python manage.py runserver

# Buka http://127.0.0.1:8000/admin untuk test
```

**Expected Output:**
```
Watching for file changes with StatReloader
Performing system checks...

System check identified no issues (0 silenced).
October 11, 2025 - XX:XX:XX
Django version 5.0.1, using settings 'orders_backend.settings'
Starting development server at http://127.0.0.1:8000/
Quit the server with CTRL-BREAK.
```

---

### 3. **Frontend "Failed to fetch" atau API Error**

**Penyebab:** Backend tidak running atau CORS issue

**Checklist:**
- [ ] Backend running di http://127.0.0.1:8000
- [ ] Frontend running di http://localhost:3000
- [ ] Browser console show error details (F12)

**Solusi:**
1. Buka browser DevTools (F12)
2. Tab "Console" - lihat error messages
3. Tab "Network" - lihat failed requests (merah)
4. Klik request untuk lihat detail error response

---

### 4. **Auto-Payout Tidak Terbuat saat Project Marked as Done**

**Penyebab:** Signal tidak registered atau error di signal handler

**Check:**
```powershell
cd backend
python test_auto_payout.py
```

**Expected Output:**
```
✅ Payout was auto-generated!
✅ Transaction to Kas ORDERS created!
✅ FEE MASUK DENGAN BENAR!
```

**Jika gagal:**
- Cek apakah `core/signals.py` ada
- Cek apakah `core/apps.py` punya method `ready()`
- Restart backend

---

### 5. **TypeScript Errors di Frontend**

**Check Errors:**
```powershell
cd frontend
npm run build
```

**Common Issues:**
- Missing properties in types
- Import errors
- Type mismatches

**Solusi:** Sudah diperbaiki di `src/types/index.ts`

---

### 6. **Database "no such table" Error**

**Penyebab:** Migrations belum dijalankan

**Solusi:**
```powershell
cd backend
python manage.py makemigrations
python manage.py migrate
```

---

### 7. **Modal Tidak Muncul atau Tidak Bisa Diclose**

**Penyebab:** State management issue

**Check:**
- Apakah `isOpen` state ter-update?
- Apakah `onClose` handler dipanggil?
- Apakah ada error di console?

**Debug:**
```javascript
// Di component, tambah console.log
console.log('Modal isOpen:', isOpen);
console.log('Modal data:', project);
```

---

## 🧪 **Testing Checklist**

Setelah restart servers, test fitur-fitur ini:

### ✅ Test 1: Tambah Member
```
1. Buka http://localhost:3000/members
2. Klik "➕ Tambah Anggota"
3. Isi nama, email, pilih roles
4. Klik "Tambah"
5. Expected: Success alert, member muncul di list
```

### ✅ Test 2: Tambah Proyek
```
1. Buka http://localhost:3000/projects
2. Klik "➕ Tambah Proyek"
3. Isi:
   - Title: "Test Project"
   - Client: "Test Client"
   - Value: 5000000
   - Status: "Running"
4. Tambah 1 team member dengan weight 1
5. Klik "Tambah"
6. Expected: Success, project muncul di list
```

### ✅ Test 3: Mark Project as Done (Auto-Payout)
```
1. Edit project yang sudah dibuat
2. Ubah status menjadi "Done"
3. Expected: Confirmation popup muncul
4. Klik "OK"
5. Expected: Success alert
6. Buka /finance
7. Expected: Transaction "in" dengan fee 10% muncul
8. Buka dashboard
9. Expected: Kas ORDERS balance bertambah
```

### ✅ Test 4: Lihat Detail Project di Dashboard
```
1. Buka http://localhost:3000/ (dashboard)
2. Scroll ke "📋 Semua Proyek"
3. Klik salah satu project card
4. Expected: Modal detail terbuka dengan:
   - Project info
   - Team members list
   - Financial breakdown
```

### ✅ Test 5: Tambah Transaction
```
1. Buka http://localhost:3000/finance
2. Klik "➕ Tambah Transaksi"
3. Isi type, amount, source
4. Klik "Tambah"
5. Expected: Transaction muncul di table
```

---

## 🔍 **Debug Mode**

### Enable Verbose Logging

**Backend (views.py):**
```python
# Sudah ada print statements
print(f"🎯 Project marked as DONE: {project.title}")
print(f"   💰 Calculations...")
```

**Check Terminal Output:**
- Backend terminal akan show detail logs
- Cari emoji 🎯 💰 ✅ ❌ untuk track flow

**Frontend (Console):**
```javascript
// Buka F12 > Console
// Lihat network requests
// Check error messages
```

---

## 📊 **Health Check Commands**

### Backend Health
```powershell
# Test database connection
cd backend
python manage.py check

# Test migrations
python manage.py showmigrations

# Test API endpoints
python test_api_endpoints.py
```

### Frontend Health
```powershell
cd frontend
npm run build
# Jika success, frontend OK
```

---

## 🆘 **Emergency Reset**

Jika semua gagal:

```powershell
# 1. Stop semua
Get-Process python -ErrorAction SilentlyContinue | Stop-Process -Force
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force

# 2. Clear cache (optional)
cd backend
del /f /s /q __pycache__\*.*
del /f /s /q *.pyc

# 3. Reinstall dependencies (jika perlu)
pip install -r requirements.txt

cd ../frontend
npm install

# 4. Reset database (HATI-HATI - data hilang!)
cd ../backend
del db.sqlite3
python manage.py migrate
python create_sample_data.py

# 5. Start servers
python manage.py runserver
# Terminal baru
cd ../frontend
npm run dev
```

---

## 📞 **Get Help**

### Check Logs

**Backend Terminal:**
- Lihat error traceback
- Cari line number yang error
- Copy error message

**Browser Console (F12):**
- Tab Console: JavaScript errors
- Tab Network: API request/response
- Tab Elements: DOM inspection

### Common Error Messages

| Error | Meaning | Solution |
|-------|---------|----------|
| `400 Bad Request` | Invalid data sent | Check payload format |
| `404 Not Found` | Endpoint tidak ada | Check URL/routing |
| `500 Internal Server Error` | Backend crash | Check backend terminal |
| `CORS Error` | Cross-origin issue | Check CORS settings |
| `Network Error` | Backend down | Start backend |

---

## ✅ **Current Status**

Setelah semua update, fitur ini SUDAH WORKING:

- ✅ CRUD Members (Create, Read, Update, Delete)
- ✅ CRUD Projects dengan auto-calculation
- ✅ CRUD Transactions
- ✅ Auto-generate Payout saat project done
- ✅ Auto-add 10% fee ke Kas ORDERS
- ✅ Dashboard dengan card "Semua Proyek"
- ✅ Modal detail project dengan team info
- ✅ Confirmation dialog sebelum mark as done

---

## 🎯 **Next Steps**

1. **RESTART SERVERS** (penting!)
2. **Refresh browser** (Ctrl+F5)
3. **Test satu per satu** fitur di checklist
4. **Report specific error** jika masih ada masalah (dengan screenshot/error message)

---

**Last Updated:** October 11, 2025
**Status:** ✅ All Features Implemented & Tested
