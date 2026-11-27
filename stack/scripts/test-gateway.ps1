# 用 new-api 客户端令牌测试本地网关。
# 用法：.\stack\scripts\test-gateway.ps1
# 注意：会发一次真实请求，可能消耗 DeepSeek 网页额度。
$ErrorActionPreference = 'Stop'

$stackDir = Split-Path -Parent $PSScriptRoot
$keyPath = Join-Path $stackDir 'client-key.txt'

if (-not (Test-Path $keyPath)) {
    throw '缺少 stack/client-key.txt。先在 new-api 创建令牌，复制后运行 .\stack\scripts\save-client-key.ps1'
}

$key = (Get-Content $keyPath -Raw).Trim()
if (-not $key) {
    throw 'stack/client-key.txt 为空。'
}

$gateway = if ($env:GATEWAY_URL) { $env:GATEWAY_URL.TrimEnd('/') } else { 'http://127.0.0.1:3001' }
$body = @{
    model = 'deepseek-chat'
    messages = @(@{ role = 'user'; content = 'Reply with exactly: OK' })
    stream = $false
    max_tokens = 32
} | ConvertTo-Json -Depth 6

$sw = [System.Diagnostics.Stopwatch]::StartNew()
try {
    $r = Invoke-RestMethod -Uri "$gateway/v1/chat/completions" `
        -Method Post `
        -Headers @{ Authorization = "Bearer $key" } `
        -ContentType 'application/json' `
        -Body $body `
        -TimeoutSec 180
    $sw.Stop()
    Write-Host "OK in $([Math]::Round($sw.Elapsed.TotalSeconds, 2))s"
    Write-Host "model: $($r.model)"
    Write-Host "content: $($r.choices[0].message.content)"
    if ($r.usage) {
        Write-Host "usage: $($r.usage | ConvertTo-Json -Compress)"
    }
} catch {
    $sw.Stop()
    Write-Host "FAILED after $([Math]::Round($sw.Elapsed.TotalSeconds, 2))s: $($_.Exception.Message)"
    if ($_.ErrorDetails) {
        Write-Host $_.ErrorDetails.Message
    }
    exit 1
}
