# Copies the stynar-content skill into your user skills folder, so Claude Code finds it in every project.
# Run from the repo folder:  powershell -ExecutionPolicy Bypass -File .\install.ps1
$src  = Join-Path $PSScriptRoot "plugins\stynar-content\skills\stynar-content"
$dest = Join-Path $HOME ".claude\skills\stynar-content"
New-Item -ItemType Directory -Force (Split-Path $dest) | Out-Null
if (Test-Path $dest) { Remove-Item -Recurse -Force $dest }
Copy-Item -Recurse $src $dest
Write-Host "Installed to $dest"
