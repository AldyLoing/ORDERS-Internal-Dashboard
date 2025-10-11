# ORDERS Test Runner
# Jalankan dengan: .\scripts\test.ps1

Write-Host "🧪 ORDERS - Running Tests..." -ForegroundColor Cyan
Write-Host ""

# Backend Tests
Write-Host "🐍 Running Backend Tests..." -ForegroundColor Green
Set-Location -Path "E:\Orders\backend"
& ".\venv\Scripts\Activate.ps1"

python manage.py test core.tests --verbosity=2

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ All backend tests passed!" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "❌ Some backend tests failed!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host "✅ All tests completed!" -ForegroundColor Green

Set-Location -Path "E:\Orders"
