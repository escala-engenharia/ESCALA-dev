# Executar no repositório de desenvolvimento. Publica os arquivos do commit HEAD.
$ErrorActionPreference = "Stop"
$PSNativeCommandUseErrorActionPreference = $true

$publicRepo = "https://github.com/0KYR4/ESCALA.git"
$sitePaths = @(
    ".github/workflows/deploy-pages.yml",
    "admin.html", "admin.js", "app.js", "home.js", "index.html", "styles.css",
    "assets", "briefing", "core", "modules"
)

$tempRoot = (Resolve-Path -LiteralPath ([IO.Path]::GetTempPath())).ProviderPath
$tempDir = Join-Path $tempRoot ("escala-pages-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $tempDir | Out-Null
$tempDir = (Resolve-Path -LiteralPath $tempDir).ProviderPath

try {
    $repo = Join-Path $tempDir "site"
    $snapshot = Join-Path $tempDir "site.zip"
    git -C $PSScriptRoot archive -o $snapshot HEAD -- $sitePaths
    git clone --single-branch --branch main $publicRepo $repo
    git -C $repo rm -r --ignore-unmatch -- $sitePaths
    Expand-Archive -LiteralPath $snapshot -DestinationPath $repo -Force
    git -C $repo add -- $sitePaths
    if (!(git -C $repo diff --cached --name-only)) {
        Write-Output "O repositório de publicação já contém esta versão."
        return
    }
    git -C $repo diff --cached --check
    git -C $repo commit -m "Atualiza o site Escala Engenharia"
    git -C $repo push origin main
} finally {
    if ([IO.Path]::GetDirectoryName($tempDir) -eq $tempRoot.TrimEnd('\', '/')) {
        Remove-Item -LiteralPath $tempDir -Recurse -Force
    }
}
