# 从剪贴板读取 new-api 客户端令牌，写入 stack/client-key.txt。
# 用法：先在 new-api 复制令牌 key，然后执行 .\stack\scripts\save-client-key.ps1
# 安全：脚本不会把 key 打印到终端。
$ErrorActionPreference = 'Stop'

$key = Get-Clipboard -Raw
if (-not $key) {
    throw '剪贴板为空。先在 new-api 里复制令牌 key。'
}

$key = $key.Trim()
if ($key.StartsWith('Bearer ')) {
    $key = $key.Substring(7).Trim()
}
if (-not $key) {
    throw '剪贴板内容无效。'
}

$stackDir = Split-Path -Parent $PSScriptRoot
$keyPath = Join-Path $stackDir 'client-key.txt'
Set-Content -Path $keyPath -Value $key -Encoding utf8

Write-Host "已保存到 $keyPath（key 不会显示）。"
