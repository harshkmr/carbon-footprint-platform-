$ErrorActionPreference = 'Stop'
$nvmDir = "$env:APPDATA\nvm"
$nodejsDir = "$env:APPDATA\nodejs"
if (!(Test-Path $nvmDir)) { New-Item -ItemType Directory -Force -Path $nvmDir | Out-Null }
Invoke-WebRequest -Uri "https://github.com/coreybutler/nvm-windows/releases/download/1.1.12/nvm-noinstall.zip" -OutFile "nvm-noinstall.zip" -UseBasicParsing
Expand-Archive -Path "nvm-noinstall.zip" -DestinationPath $nvmDir -Force
Remove-Item "nvm-noinstall.zip"

$settings = @"
root: $nvmDir
path: $nodejsDir
arch: 64
proxy: none
"@
Set-Content -Path "$nvmDir\settings.txt" -Value $settings

[System.Environment]::SetEnvironmentVariable('NVM_HOME', $nvmDir, 'User')
[System.Environment]::SetEnvironmentVariable('NVM_SYMLINK', $nodejsDir, 'User')

$userPath = [System.Environment]::GetEnvironmentVariable('PATH', 'User')
if ($userPath -notmatch "nvm") {
    [System.Environment]::SetEnvironmentVariable('PATH', "$nvmDir;$nodejsDir;$userPath", 'User')
}

& "$nvmDir\nvm.exe" install 18
& "$nvmDir\nvm.exe" use 18

$env:PATH = "$nvmDir;$nodejsDir;" + $env:PATH
Set-Content -Path ".nvmrc" -Value "18"
