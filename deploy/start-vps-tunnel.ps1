$ErrorActionPreference = 'Continue'
$projectRoot = Split-Path -Parent $PSScriptRoot
$key = Join-Path $projectRoot '.tools\ssh\lunheng_deploy_ed25519'
$ssh = Join-Path $env:WINDIR 'System32\OpenSSH\ssh.exe'
if (!(Test-Path $key)) { throw "Missing SSH key: $key" }
while ($true) {
    & $ssh -i $key -o BatchMode=yes -o ConnectTimeout=15 -o ServerAliveInterval=15 -o ServerAliveCountMax=3 -o ExitOnForwardFailure=yes -o StrictHostKeyChecking=accept-new -N -R 127.0.0.1:3000:127.0.0.1:3000 root@154.49.158.32
    Start-Sleep -Seconds 5
}
