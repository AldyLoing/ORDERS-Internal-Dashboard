# ORDERS Backend Development Script
# Jalankan dengan: .\scripts\dev-backend.ps1

Write-Host "🧠 ORDERS Backend - Starting Development Server..." -ForegroundColor Cyan
Write-Host ""

# Masuk ke direktori backend
Set-Location -Path "E:\Orders\backend"

# Cek apakah venv sudah ada
if (-not (Test-Path "venv")) {
    Write-Host "⚠️  Virtual environment belum ada. Membuat venv..." -ForegroundColor Yellow
    python -m venv venv
    Write-Host "✅ Virtual environment dibuat!" -ForegroundColor Green
}

# Aktifkan virtual environment
Write-Host "🔄 Mengaktifkan virtual environment..." -ForegroundColor Cyan
& ".\venv\Scripts\Activate.ps1"

# Cek apakah dependencies sudah terinstall
Write-Host "📦 Checking dependencies..." -ForegroundColor Cyan
$pipList = pip list
if ($pipList -notmatch "Django") {
    Write-Host "⚠️  Dependencies belum terinstall. Installing..." -ForegroundColor Yellow
    pip install -r requirements.txt
    Write-Host "✅ Dependencies installed!" -ForegroundColor Green
}

# Run migrations jika belum
Write-Host "🔄 Running migrations..." -ForegroundColor Cyan
python manage.py migrate --noinput

# Start server
Write-Host ""
Write-Host "✅ Starting Django development server..." -ForegroundColor Green
Write-Host "🌐 Backend: http://localhost:8000" -ForegroundColor Cyan
Write-Host "🔧 Admin: http://localhost:8000/admin" -ForegroundColor Cyan
Write-Host ""
Write-Host "Tekan Ctrl+C untuk stop server" -ForegroundColor Yellow
Write-Host ""

python manage.py runserver
