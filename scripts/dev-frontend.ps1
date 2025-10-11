# ORDERS Frontend Development Script
# Jalankan dengan: .\scripts\dev-frontend.ps1

Write-Host "🧠 ORDERS Frontend - Starting Development Server..." -ForegroundColor Cyan
Write-Host ""

# Masuk ke direktori frontend
Set-Location -Path "E:\Orders\frontend"

# Cek apakah node_modules sudah ada
if (-not (Test-Path "node_modules")) {
    Write-Host "⚠️  Dependencies belum terinstall. Running npm install..." -ForegroundColor Yellow
    npm install
    Write-Host "✅ Dependencies installed!" -ForegroundColor Green
}

# Cek apakah .env.local ada
if (-not (Test-Path ".env.local")) {
    Write-Host "⚠️  File .env.local belum ada. Copying from .env.example..." -ForegroundColor Yellow
    Copy-Item .env.example .env.local
    Write-Host "✅ .env.local created!" -ForegroundColor Green
}

# Start server
Write-Host ""
Write-Host "✅ Starting Next.js development server..." -ForegroundColor Green
Write-Host "🌐 Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Tekan Ctrl+C untuk stop server" -ForegroundColor Yellow
Write-Host ""

npm run dev
