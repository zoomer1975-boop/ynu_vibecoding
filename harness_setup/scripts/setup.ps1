# 로컬 검증 환경 준비 (반복 실행해도 안전). 저장소 루트에서 실행: powershell -File harness_setup/scripts/setup.ps1
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..\..")

Write-Output "[setup] npm 의존성"
npm install --no-audit --no-fund
if (-not $?) { throw "npm install 실패" }

Write-Output "[setup] ego lite 확인(e2e 브라우저)"
ego-browser --version
if (-not $?) { throw "ego-browser를 찾을 수 없습니다. ego lite 설치가 필요합니다" }

if (-not (Test-Path ".venv\Scripts\python.exe")) {
  Write-Output "[setup] Python 가상환경 생성"
  python -m venv .venv
}
Write-Output "[setup] Python 패키지(python-pptx, PyYAML)"
.\.venv\Scripts\python.exe -m pip install -q -r requirements-dev.txt
if (-not $?) { throw "pip install 실패" }

if (-not (Test-Path ".env.local")) {
  Write-Output "[setup] .env.local 없음 — DB 검증(e2e:db, rls-check)은 대기 상태로 남습니다. 형식: .env.local.example"
}
Write-Output "[setup] 완료"
