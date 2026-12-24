# Only package the specified runtime inputs. Never include local credentials or a live DB.
$ErrorActionPreference = 'Stop'
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
  $out = 'dist/lunheng'
  $model = 'asr-models/faster-whisper-small'
  if ((Get-FileHash "$model/model.bin").Hash -ne '3e305921506d8872816023e4c273e75d2419fb89b24da97b4fe7bce14170d671') { throw 'Unexpected model.bin' }
  $files = @('deploy/deploy.sh','deploy/docker-compose.prod.yml','deploy/Caddyfile','deploy/env.example',
    'tests/fixtures/asr-zh-20s.wav',"$model/config.json","$model/tokenizer.json","$model/vocabulary.txt","$model/model.bin")
  foreach ($file in $files) {
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent "$out/$file") | Out-Null
    Copy-Item -LiteralPath $file -Destination "$out/$file"
  }
  Set-Content -Path "$out/deploy/offline" -Value 'linux/amd64' -Encoding Ascii
  $paths = @('images.tar','deploy/offline') + $files
  tar.exe -cf dist/lunheng-hk.tar -C $out @paths
  if ($LASTEXITCODE) { throw 'Bundle creation failed' }
  $hash = (Get-FileHash 'dist/lunheng-hk.tar').Hash.ToLowerInvariant()
  [IO.File]::WriteAllText((Join-Path $PWD 'dist/lunheng-hk.tar.sha256'), "$hash  lunheng-hk.tar`n", [Text.Encoding]::ASCII)
  Get-Item 'dist/lunheng-hk.tar' | Select-Object FullName,Length
} finally { Pop-Location }
