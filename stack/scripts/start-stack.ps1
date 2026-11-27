# 启动/更新本地 AI 网关栈（new-api + openseek）。
# 用法：在仓库任意位置执行 .\stack\scripts\start-stack.ps1
$ErrorActionPreference = 'Stop'

$stackDir = Split-Path -Parent $PSScriptRoot
$repoRoot = Split-Path -Parent $stackDir
$compose = Join-Path $stackDir 'docker-compose.yml'

if (-not (Test-Path $compose)) {
    throw "找不到 compose 文件：$compose"
}

Set-Location $repoRoot
docker compose -f $compose up -d
if ($LASTEXITCODE -ne 0) {
    throw 'docker compose up 失败'
}

Write-Host ''
Write-Host '服务状态：'
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}" | Select-String -Pattern 'new-api|openseek'
Write-Host ''
Write-Host 'new-api:  http://127.0.0.1:3001'
Write-Host 'openseek: http://127.0.0.1:2666'
