# 从剪贴板读取 DeepSeek 网页版 userToken，写入 .sidecars/openseek/.env。
# 用法：先在浏览器复制 userToken，然后执行 .\stack\scripts\set-token-from-clipboard.ps1
# 安全：脚本不会把 token 打印到终端。
$ErrorActionPreference = 'Stop'

$raw = Get-Clipboard -Raw
if (-not $raw) {
    throw '剪贴板为空。先在浏览器里复制 DeepSeek 的 userToken。'
}

$token = $raw.Trim()
if ($token.StartsWith('Bearer ')) {
    $token = $token.Substring(7).Trim()
}
if ($token.StartsWith('{')) {
    # localStorage 里可能是 {"value":"...","__version":"0"} 这种 JSON。
    try {
        $obj = $token | ConvertFrom-Json
        foreach ($name in 'value', 'token', 'userToken') {
            if ($obj.PSObject.Properties.Name -contains $name -and $obj.$name) {
                $token = [string]$obj.$name
                break
            }
        }
    } catch {
        # 保留原值；如果不对，OpenSeek 会返回鉴权错误。
    }
}
$token = $token.Trim().Trim('"').Trim("'").Trim()
if (-not $token -or $token -eq 'YOUR_DEEPSEEK_TOKEN_HERE') {
    throw '剪贴板内容无效。请复制 userToken 的值。'
}

$stackDir = Split-Path -Parent $PSScriptRoot
$repoRoot = Split-Path -Parent $stackDir
$sidecarDir = Join-Path $repoRoot '.sidecars\openseek'
$envPath = Join-Path $sidecarDir '.env'

if (-not (Test-Path $sidecarDir)) {
    throw "找不到 $sidecarDir。先按 stack/README.md 准备 OpenSeek 源码。"
}

Set-Content -Path $envPath -Value "# DeepSeek Web Session Bearer Token`ntoken=$token" -Encoding utf8

Write-Host '已写入 .sidecars/openseek/.env（token 不会显示）。'
Write-Host '接下来重建 OpenSeek：.\stack\scripts\restart-openseek.ps1'
