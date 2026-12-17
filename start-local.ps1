$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$BackendDir = Join-Path $Root "backend"
$FrontendDir = Join-Path $Root "frontend"

$BackendPython = Join-Path $BackendDir ".venv\Scripts\python.exe"
$AlembicExe = Join-Path $BackendDir ".venv\Scripts\alembic.exe"

if (-not (Test-Path $BackendPython)) {
    Write-Error "Backend virtual environment not found at $BackendPython. Run 'cd backend; python -m venv .venv; .\.venv\Scripts\pip.exe install -r requirements.txt' first."
}

if (-not (Test-Path (Join-Path $BackendDir ".env"))) {
    Copy-Item (Join-Path $BackendDir ".env.example") (Join-Path $BackendDir ".env")
    Write-Host "Created backend\.env from backend\.env.example" -ForegroundColor Yellow
}

if (-not (Test-Path (Join-Path $FrontendDir ".env.local"))) {
    Copy-Item (Join-Path $FrontendDir ".env.example") (Join-Path $FrontendDir ".env.local")
    Write-Host "Created frontend\.env.local from frontend\.env.example" -ForegroundColor Yellow
}

Write-Host "Applying Alembic database migrations..." -ForegroundColor Cyan
Push-Location $BackendDir
try {
    & $AlembicExe upgrade head
    if ($LASTEXITCODE -ne 0) {
        throw "alembic upgrade head failed with exit code $LASTEXITCODE"
    }
}
finally {
    Pop-Location
}

Write-Host "Starting FastAPI backend on http://127.0.0.1:8000 ..." -ForegroundColor Cyan
$BackendProc = Start-Process -FilePath $BackendPython `
    -ArgumentList "-m", "uvicorn", "app.main:app", "--reload", "--host", "127.0.0.1", "--port", "8000" `
    -WorkingDirectory $BackendDir `
    -NoNewWindow `
    -PassThru

try {
    Write-Host "Starting Next.js frontend on http://localhost:3000 ..." -ForegroundColor Cyan
    Write-Host "Press Ctrl+C to stop both servers." -ForegroundColor DarkGray
    Push-Location $FrontendDir
    try {
        & npm.cmd run dev
    }
    finally {
        Pop-Location
    }
}
finally {
    if ($BackendProc -and -not $BackendProc.HasExited) {
        Write-Host "`nStopping FastAPI backend..." -ForegroundColor Yellow
        Stop-Process -Id $BackendProc.Id -Force -ErrorAction SilentlyContinue
    }
}
