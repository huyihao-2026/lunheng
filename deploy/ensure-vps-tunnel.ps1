$ErrorActionPreference = 'SilentlyContinue'
$existing = Get-CimInstance Win32_Process | Where-Object {
    $_.Name -eq 'ssh.exe' -and $_.CommandLine -match '154\.49\.158\.32'
}
if ($existing) { exit 0 }

$vbs = Join-Path $PSScriptRoot 'start-vps-tunnel.vbs'
if (Test-Path $vbs) {
    Start-Process -FilePath 'wscript.exe' -ArgumentList ('//B "' + $vbs + '"') -WindowStyle Hidden
}
