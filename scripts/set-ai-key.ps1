param(
  [switch]$SelfTest
)

# 论衡 V7 — 安全写入 DeepSeek API Key（GUI 版）
# 用法：双击项目根目录的 "set-deepseek-key.bat"。
# Key 只写入本机 .env.local；不回显、不写日志、不发送到网络。

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$envPath = Join-Path $projectRoot ".env.local"

function Write-KeyFile {
  param(
    [Parameter(Mandatory = $true)][string]$Path,
    [Parameter(Mandatory = $true)][string]$Key
  )

  if (-not (Test-Path -LiteralPath $Path)) {
    throw "找不到 .env.local，请先在项目根目录完成初始化。"
  }

  $lines = @(Get-Content -LiteralPath $Path -Encoding UTF8)
  $hasKey = $false
  $hasMock = $false
  $updated = New-Object System.Collections.Generic.List[string]

  foreach ($line in $lines) {
    if ($line -match '^\s*AI_API_KEY\s*=') {
      $hasKey = $true
      [void]$updated.Add('AI_API_KEY="' + $Key + '"')
    }
    elseif ($line -match '^\s*AI_MOCK\s*=') {
      $hasMock = $true
      [void]$updated.Add('AI_MOCK="0"')
    }
    else {
      [void]$updated.Add($line)
    }
  }

  if (-not $hasKey) { [void]$updated.Add('AI_API_KEY="' + $Key + '"') }
  if (-not $hasMock) { [void]$updated.Add('AI_MOCK="0"') }

  $utf8 = New-Object System.Text.UTF8Encoding($false)
  [System.IO.File]::WriteAllLines($Path, [string[]]$updated.ToArray(), $utf8)
}

# 无界面自检：复制一份临时 .env.local，写入假 Key，验证后删除。
if ($SelfTest) {
  $tmp = Join-Path $env:TEMP ("lunheng-key-selftest-" + [guid]::NewGuid().ToString("N") + ".env")
  Copy-Item -LiteralPath $envPath -Destination $tmp
  try {
    $dummy = "sk-" + ("a" * 24)
    Write-KeyFile -Path $tmp -Key $dummy
    $content = Get-Content -LiteralPath $tmp -Raw
    if ($content -notmatch 'AI_API_KEY="sk-a{24}"') { throw "AI_API_KEY 未正确写入" }
    if ($content -notmatch 'AI_MOCK="0"') { throw "AI_MOCK 未正确写入" }
    Write-Output "SELFTEST_OK"
  }
  finally {
    Remove-Item -LiteralPath $tmp -Force -ErrorAction SilentlyContinue
  }
  exit 0
}

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[System.Windows.Forms.Application]::EnableVisualStyles()

$form = New-Object System.Windows.Forms.Form
$form.Text = "论衡 · 设置 DeepSeek API Key"
$form.ClientSize = New-Object System.Drawing.Size(540, 238)
$form.StartPosition = "CenterScreen"
$form.FormBorderStyle = "FixedDialog"
$form.MaximizeBox = $false
$form.MinimizeBox = $false
$form.TopMost = $true
$form.Font = New-Object System.Drawing.Font("Microsoft YaHei UI", 9)

$title = New-Object System.Windows.Forms.Label
$title.Text = "粘贴 DeepSeek API Key（以 sk- 开头）"
$title.SetBounds(20, 16, 500, 22)
$form.Controls.Add($title)

$note = New-Object System.Windows.Forms.Label
$note.Text = "只写入本机 .env.local；不回显、不上传、不进 Git。"
$note.ForeColor = [System.Drawing.Color]::DimGray
$note.SetBounds(20, 40, 500, 20)
$form.Controls.Add($note)

$box = New-Object System.Windows.Forms.TextBox
$box.SetBounds(20, 68, 500, 30)
$box.UseSystemPasswordChar = $true
$box.Font = New-Object System.Drawing.Font("Consolas", 11)
$form.Controls.Add($box)

$status = New-Object System.Windows.Forms.Label
$status.Text = "等待输入。按 Ctrl+V 粘贴，或点「从剪贴板读取」。"
$status.ForeColor = [System.Drawing.Color]::DimGray
$status.SetBounds(20, 106, 500, 22)
$form.Controls.Add($status)

$clip = New-Object System.Windows.Forms.Button
$clip.Text = "从剪贴板读取"
$clip.SetBounds(20, 146, 150, 32)
$form.Controls.Add($clip)

$show = New-Object System.Windows.Forms.Button
$show.Text = "显示"
$show.SetBounds(180, 146, 70, 32)
$form.Controls.Add($show)

$save = New-Object System.Windows.Forms.Button
$save.Text = "保存"
$save.SetBounds(330, 146, 90, 34)
$form.Controls.Add($save)

$cancel = New-Object System.Windows.Forms.Button
$cancel.Text = "取消"
$cancel.SetBounds(430, 146, 90, 34)
$form.Controls.Add($cancel)

$form.AcceptButton = $save
$form.CancelButton = $cancel

$clip.Add_Click({
    try {
      $text = Get-Clipboard -Raw -ErrorAction Stop
    }
    catch {
      [System.Windows.Forms.MessageBox]::Show("读取剪贴板失败。请直接在输入框里按 Ctrl+V 粘贴。", "剪贴板", "OK", "Warning") | Out-Null
      return
    }
    if ([string]::IsNullOrWhiteSpace($text)) {
      $status.Text = "剪贴板为空。请先复制 Key。"
      return
    }
    $text = $text.Trim()
    if ($text -notmatch '^sk-[A-Za-z0-9_\-]{16,}$') {
      $status.Text = "剪贴板里的内容不像 DeepSeek Key（应以 sk- 开头）。"
      return
    }
    $box.Text = $text
    $status.Text = "已从剪贴板读取，点「保存」写入。"
  })

$show.Add_Click({
    $box.UseSystemPasswordChar = -not $box.UseSystemPasswordChar
    $show.Text = if ($box.UseSystemPasswordChar) { "显示" } else { "隐藏" }
  })

$save.Add_Click({
    $key = $box.Text.Trim()
    if ([string]::IsNullOrWhiteSpace($key)) {
      $status.Text = "还没有输入 Key。"
      return
    }
    if ($key -notmatch '^sk-[A-Za-z0-9_\-]{16,}$') {
      $status.Text = "格式不像 DeepSeek Key（应以 sk- 开头，且不含空格）。"
      return
    }

    try {
      Write-KeyFile -Path $envPath -Key $key
    }
    catch {
      [System.Windows.Forms.MessageBox]::Show("写入失败：`n" + $_.Exception.Message + "`n`n文件：$envPath", "保存失败", "OK", "Error") | Out-Null
      return
    }

    $length = $key.Length
    $key = $null
    $box.Text = ""
    [System.Windows.Forms.MessageBox]::Show(
      "已写入本机 .env.local。`n`nKey 长度：$length（内容不会显示）`nAI_MOCK 已设为 0。`n`n请关闭窗口，回到对话回复：已写入。",
      "保存成功",
      "OK",
      "Information"
    ) | Out-Null
    $form.Close()
  })

$cancel.Add_Click({ $form.Close() })

[void]$form.ShowDialog()
