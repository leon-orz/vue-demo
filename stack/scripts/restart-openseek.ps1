# 修改 .sidecars/openseek/.env 或 config.json 后，重建 OpenSeek 容器。
# 用法：.\stack\scripts\restart-openseek.ps1
$ErrorActionPreference = 'Stop'

$stackDir = Split-Path -Parent $PSScriptRoot
$repoRoot = Split-Path -Parent $stackDir
$compose = Join-Path $stackDir 'docker-compose.yml'

if (-not (Test-Path $compose)) {
    throw "找不到 compose 文件：$compose"
}

Set-Location $repoRoot
docker compose -f $compose up -d --build --force-recreate openseek
if ($LASTEXITCODE -ne 0) {
    throw 'OpenSeek 重建失败'
}

Write-Host ''
Write-Host 'OpenSeek 最近日志：'
docker logs openseek --tail 20
