# SA-11 Studio — Tek Komutla Başlatıcı (Python Active Filter DSP + TypeScript Web Arayüzü)
Write-Host "SA-11 Studio baslatiliyor..." -ForegroundColor Cyan

# 1. Python FastAPI DSP Backend (Port 8000 — opsiyonel, kuruluysa başlat)
$pythonCmd = Get-Command python -ErrorAction SilentlyContinue
if (-not $pythonCmd) { $pythonCmd = Get-Command py -ErrorAction SilentlyContinue }
if ($pythonCmd) {
  Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PSScriptRoot\backend'; & '$($pythonCmd.Source)' -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload"
  Write-Host "Python DSP API: http://127.0.0.1:8000/docs" -ForegroundColor Green
} else {
  Write-Host "Python bulunamadi; tarayici ici TypeScript DSP yedegi kullanilacak." -ForegroundColor Yellow
}

# 2. TypeScript Vite Frontend (Port 5173 — npm.cmd ExecutionPolicy sorunsuz)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PSScriptRoot\frontend'; npm.cmd run dev"

Start-Sleep -Seconds 2
Write-Host "SA-11 Studio Web: http://localhost:5173" -ForegroundColor Green
