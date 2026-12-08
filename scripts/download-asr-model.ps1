param(
  [string]$Dir = "asr-models\faster-whisper-small",
  [string]$Base = "https://hf-mirror.com/Systran/faster-whisper-small/resolve/main"
)

$ErrorActionPreference = "Stop"
New-Item -ItemType Directory -Force -Path $Dir | Out-Null
$files = @("config.json", "tokenizer.json", "vocabulary.txt", "model.bin")

foreach ($f in $files) {
  $out = Join-Path $Dir $f
  if (Test-Path $out) {
    Write-Host "skip $f (exists)"
    continue
  }
  Write-Host "download $f"
  curl.exe -fL --retry 3 --retry-delay 2 -o $out "$Base/$f"
}

Get-ChildItem $Dir | Select-Object Name, Length
Write-Host "OK: mount $Dir to /models in docker compose"
