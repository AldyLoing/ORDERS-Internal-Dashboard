# ORDERS Setup Script - First Time Setup
# Jalankan dengan: .\scripts\setup.ps1

Write-Host "🧠 ORDERS Internal Dashboard - First Time Setup" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host ""

# ========== BACKEND SETUP ==========
Write-Host "🐍 Setting up Backend (Django)..." -ForegroundColor Green
Write-Host ""

Set-Location -Path "E:\Orders\backend"

# Create venv
if (-not (Test-Path "venv")) {
    Write-Host "📦 Creating virtual environment..." -ForegroundColor Yellow
    python -m venv venv
    Write-Host "✅ Virtual environment created!" -ForegroundColor Green
} else {
    Write-Host "✅ Virtual environment already exists" -ForegroundColor Green
}

# Activate venv
Write-Host "🔄 Activating virtual environment..." -ForegroundColor Yellow
& ".\venv\Scripts\Activate.ps1"

# Install dependencies
Write-Host "📦 Installing Python dependencies..." -ForegroundColor Yellow
pip install --upgrade pip
pip install -r requirements.txt

# Setup .env
if (-not (Test-Path ".env")) {
    Write-Host "🔑 Creating .env file..." -ForegroundColor Yellow
    Copy-Item .env.example .env
    Write-Host "✅ .env created! Edit file ini untuk production." -ForegroundColor Green
} else {
    Write-Host "✅ .env already exists" -ForegroundColor Green
}

# Run migrations
Write-Host "🗄️  Running database migrations..." -ForegroundColor Yellow
python manage.py makemigrations
python manage.py migrate

Write-Host ""
Write-Host "✅ Backend setup complete!" -ForegroundColor Green
Write-Host ""

# ========== FRONTEND SETUP ==========
Write-Host "⚛️  Setting up Frontend (Next.js)..." -ForegroundColor Green
Write-Host ""

Set-Location -Path "E:\Orders\frontend"

# Install dependencies
Write-Host "📦 Installing Node dependencies (this may take a while)..." -ForegroundColor Yellow
npm install

# Setup .env.local
if (-not (Test-Path ".env.local")) {
    Write-Host "🔑 Creating .env.local file..." -ForegroundColor Yellow
    Copy-Item .env.example .env.local
    Write-Host "✅ .env.local created!" -ForegroundColor Green
} else {
    Write-Host "✅ .env.local already exists" -ForegroundColor Green
}

Write-Host ""
Write-Host "✅ Frontend setup complete!" -ForegroundColor Green
Write-Host ""

# ========== DONE ==========
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host "🎉 Setup selesai!" -ForegroundColor Green
Write-Host ""
Write-Host "Langkah selanjutnya:" -ForegroundColor Cyan
Write-Host "1. Buat superuser untuk admin:" -ForegroundColor White
Write-Host "   cd E:\Orders\backend" -ForegroundColor Gray
Write-Host "   .\venv\Scripts\Activate.ps1" -ForegroundColor Gray
Write-Host "   python manage.py createsuperuser" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Jalankan backend:" -ForegroundColor White
Write-Host "   .\scripts\dev-backend.ps1" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Jalankan frontend (terminal baru):" -ForegroundColor White
Write-Host "   .\scripts\dev-frontend.ps1" -ForegroundColor Gray
Write-Host ""
Write-Host "4. Buka browser:" -ForegroundColor White
Write-Host "   http://localhost:3000 (Frontend)" -ForegroundColor Gray
Write-Host "   http://localhost:8000/admin (Backend Admin)" -ForegroundColor Gray
Write-Host ""
Write-Host "=================================================" -ForegroundColor Cyan

Set-Location -Path "E:\Orders"
