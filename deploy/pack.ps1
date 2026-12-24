$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Push-Location $root
try {
  $out = 'dist/lunheng'
  New-Item -ItemType Directory -Force -Path $out | Out-Null
  docker build -t lunheng:budget .
  if ($LASTEXITCODE) { throw 'App build failed' }
  docker pull caddy:2.11.9-alpine
  if ($LASTEXITCODE) { throw 'Caddy pull failed' }
  $asr = 'fedirz/faster-whisper-server@sha256:760e5e43d427dc6cfbbc4731934b908b7de9c7e6d5309c6a1f0c8c923a5b6030'
  docker pull $asr
  if ($LASTEXITCODE) { throw 'Whisper pull failed' }
  docker tag $asr lunheng:whisper-760e5e43
  if ($LASTEXITCODE) { throw 'Whisper tag failed' }
  docker save -o "$out/images.tar" lunheng:whisper-760e5e43 lunheng:budget caddy:2.11.9-alpine
  if ($LASTEXITCODE) { throw 'Image export failed' }
  & "$PSScriptRoot/bundle.ps1"
} finally { Pop-Location }
