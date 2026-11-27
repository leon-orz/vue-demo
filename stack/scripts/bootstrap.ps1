# 一键准备并启动本地 AI 网关（Windows）。
# 目标：新电脑 git clone 后，尽量少手动步骤；密钥/管理员/渠道仍由你本地配置。
#
# 用法：
#   .\stack\scripts\bootstrap.ps1
#   .\stack\scripts\bootstrap.ps1 -DeepSeekTokenFromClipboard
#   .\stack\scripts\bootstrap.ps1 -OpenSeekZip C:\path\OpenSeek-main.zip
#   .\stack\scripts\bootstrap.ps1 -NoStart
param(
    [string]$OpenSeekRepo = 'https://github.com/reth-team/OpenSeek',
    [string]$OpenSeekZip = '',
    [switch]$DeepSeekTokenFromClipboard,
    [switch]$NoStart
)

$ErrorActionPreference = 'Stop'

$stackDir = Split-Path -Parent $PSScriptRoot
$repoRoot = Split-Path -Parent $stackDir
$sidecarDir = Join-Path $repoRoot '.sidecars\openseek'
$stackEnv = Join-Path $stackDir '.env'
$stackEnvExample = Join-Path $stackDir '.env.example'
$sidecarEnv = Join-Path $sidecarDir '.env'
$compose = Join-Path $stackDir 'docker-compose.yml'

function Write-Step([string]$Text) {
    Write-Host ''
    Write-Host "== $Text =="
}

function Wait-Http([string]$Url, [int]$Seconds) {
    $deadline = (Get-Date).AddSeconds($Seconds)
    while ((Get-Date) -lt $deadline) {
        try {
            $r = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 5
            if ($r.StatusCode -ge 200 -and $r.StatusCode -lt 500) {
                return $true
            }
        } catch {
            # 服务还没起来，继续等
        }
        Start-Sleep -Seconds 2
    }
    return $false
}

if (-not (Test-Path $compose)) {
    throw "找不到 compose 文件：$compose"
}

if (-not $NoStart) {
    Write-Step '检查 Docker'
    if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
        throw '未找到 docker。先安装并启动 Docker Desktop。'
    }
    docker info --format '{{.ServerVersion}}' 2>$null | Out-Null
    if ($LASTEXITCODE -ne 0) {
        throw 'Docker Desktop 未运行，先启动 Docker Desktop。'
    }
    Write-Host 'Docker OK'
}

Write-Step '准备 stack/.env'
if (-not (Test-Path $stackEnv)) {
    if (-not (Test-Path $stackEnvExample)) {
        throw "缺少 $stackEnvExample"
    }
    $secret = ([guid]::NewGuid().ToString('N') + [guid]::NewGuid().ToString('N'))
    Set-Content -Path $stackEnv -Value "SESSION_SECRET=$secret" -Encoding utf8
    Write-Host '已生成 stack/.env（随机 SESSION_SECRET）'
} else {
    Write-Host 'stack/.env 已存在，保留'
}

Write-Step '准备 OpenSeek 源码'
$needSidecar = -not (Test-Path (Join-Path $sidecarDir 'requirements.txt'))
if ($needSidecar) {
    if (Test-Path $sidecarDir) {
        throw "$sidecarDir 已存在但不完整（缺 requirements.txt）。请检查或删除后重试。"
    }
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $sidecarDir) | Out-Null

    if ($OpenSeekZip) {
        if (-not (Test-Path $OpenSeekZip)) {
            throw "找不到 OpenSeekZip：$OpenSeekZip"
        }
        $tmp = Join-Path $env:TEMP ("openseek-" + [guid]::NewGuid().ToString('N'))
        Expand-Archive -Path $OpenSeekZip -DestinationPath $tmp -Force
        $root = Get-ChildItem $tmp -Directory | Select-Object -First 1
        if (-not $root) {
            throw 'zip 里没有目录，无法定位 OpenSeek 源码。'
        }
        Move-Item -LiteralPath $root.FullName -Destination $sidecarDir
        Remove-Item -LiteralPath $tmp -Recurse -Force
        Write-Host "已从 zip 解压到 $sidecarDir"
    } else {
        Write-Host "从 $OpenSeekRepo 克隆（国内网络慢时可改用 -OpenSeekZip）..."
        git clone --depth 1 $OpenSeekRepo $sidecarDir
        if ($LASTEXITCODE -ne 0) {
            throw '克隆失败。可手动下载 OpenSeek zip，然后用 -OpenSeekZip <路径> 重试。'
        }
    }
} else {
    Write-Host 'OpenSeek 源码已存在，保留'
}

# 保证构建上下文排除 .env/.venv，避免 token 被 COPY 进镜像。
# 即使 Docker 不读取 Dockerfile.dockerignore，这个上下文级 .dockerignore 也会生效。
$dockerIgnore = Join-Path $sidecarDir '.dockerignore'
if (-not (Test-Path $dockerIgnore)) {
    Set-Content -Path $dockerIgnore -Value ".venv/`n.env`n__pycache__/`n*.pyc`n.git/" -Encoding utf8
    Write-Host '已创建 .sidecars/openseek/.dockerignore（排除 .env/.venv）'
}

Write-Step '准备 DeepSeek token'
if ($DeepSeekTokenFromClipboard) {
    & (Join-Path $PSScriptRoot 'set-token-from-clipboard.ps1')
} elseif (-not (Test-Path $sidecarEnv)) {
    $example = Join-Path $sidecarDir '.env.example'
    if (Test-Path $example) {
        Copy-Item $example $sidecarEnv
    } else {
        Set-Content -Path $sidecarEnv -Value 'token=YOUR_DEEPSEEK_TOKEN_HERE' -Encoding utf8
    }
    Write-Host '已创建 .sidecars/openseek/.env（占位 token）'
} else {
    Write-Host '.sidecars/openseek/.env 已存在，保留'
}

$tokenReady = $false
if (Test-Path $sidecarEnv) {
    $text = Get-Content $sidecarEnv -Raw
    $tokenReady = ($text -match '(?m)^token=\s*\S+') -and ($text -notmatch 'YOUR_DEEPSEEK_TOKEN_HERE')
}
if (-not $tokenReady) {
    Write-Host '警告：DeepSeek token 还是占位符。OpenSeek 先不启动。'
}

if ($NoStart) {
    Write-Host ''
    Write-Host 'NoStart 已指定，跳过启动。'
    return
}

Write-Step '启动 new-api'
Set-Location $repoRoot
docker compose -f $compose up -d new-api
if ($LASTEXITCODE -ne 0) {
    throw 'new-api 启动失败'
}

if ($tokenReady) {
    Write-Step '构建并启动 OpenSeek'
    docker compose -f $compose up -d --build openseek
    if ($LASTEXITCODE -ne 0) {
        throw 'OpenSeek 启动失败'
    }
}

Write-Step '等待服务'
if (Wait-Http 'http://127.0.0.1:3001/' 60) {
    Write-Host 'new-api OK: http://127.0.0.1:3001'
} else {
    Write-Host 'new-api 60 秒内没有响应，查看 docker logs new-api'
}

if ($tokenReady) {
    if (Wait-Http 'http://127.0.0.1:2666/v1/models' 60) {
        Write-Host 'OpenSeek OK: http://127.0.0.1:2666'
    } else {
        Write-Host 'OpenSeek 60 秒内没有响应，查看 docker logs openseek'
    }
}

Write-Step '下一步'
Write-Host '1. 打开 http://127.0.0.1:3001 创建管理员'
Write-Host '2. 添加渠道：OpenAI / http://openseek:2666 / sk-dummy / deepseek-chat,deepseek-reasoning'
Write-Host '3. 创建客户端令牌，复制后运行 .\stack\scripts\save-client-key.ps1'
Write-Host '4. 配置 OMP/DSH：http://127.0.0.1:3001/v1，模型 deepseek-chat'

if (-not $tokenReady) {
    Write-Host ''
    Write-Host 'DeepSeek token 尚未填写：'
    Write-Host '  编辑 .sidecars/openseek/.env，把 token= 改成 userToken'
    Write-Host '  或复制 userToken 后运行 .\stack\scripts\set-token-from-clipboard.ps1'
    Write-Host '  然后运行 .\stack\scripts\restart-openseek.ps1'
}
