# 论衡 / Lunheng — 本机生产启动脚本（无需全局 Node / pnpm）
# 用法：powershell -ExecutionPolicy Bypass -File .\scripts\start-local.ps1
param(
  [int]$Port = 3000
)

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new()
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$nodeRoot = Join-Path $env:USERPROFILE ".workbuddy\binaries\node\versions"
$node = Get-ChildItem -Path $nodeRoot -Filter "node.exe" -Recurse -ErrorAction SilentlyContinue |
  Sort-Object LastWriteTime -Descending |
  Select-Object -First 1

if (-not $node) {
  throw "未找到 Node：$nodeRoot\*\node.exe。请先安装 WorkBuddy Node 或改用 Docker。"
}

if (-not (Test-Path (Join-Path $root "node_modules\next\dist\bin\next"))) {
  throw "node_modules 不完整，请先运行 pnpm install。"
}

$listener = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
if ($listener) {
  $pids = ($listener | Select-Object -ExpandProperty OwningProcess -Unique) -join ", "
  Write-Host "端口 $Port 已被占用（PID: $pids）。请先停止占用进程，或使用 -Port 3001 启动。" -ForegroundColor Yellow
  Write-Host "查看进程：Get-Process -Id $pids" -ForegroundColor Yellow
  exit 1
}

Write-Host "Node : $($node.FullName)" -ForegroundColor Cyan
Write-Host "Root : $root" -ForegroundColor Cyan
Write-Host "URL  : http://localhost:$Port" -ForegroundColor Green

& $node.FullName (Join-Path $root "node_modules\next\dist\bin\next") start -p $Port
