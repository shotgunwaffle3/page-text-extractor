$ErrorActionPreference = 'Stop'
$dir = $PSScriptRoot
$python = (Get-Command python.exe -ErrorAction Stop).Source
$launcher = Join-Path $dir 'host.cmd'
@("@echo off", ('"{0}" "{1}"' -f $python,(Join-Path $dir 'host.py'))) | Set-Content -Encoding ASCII $launcher
$manifest = Join-Path $dir 'host.json'
@{name='page_text_extractor_deepl';description='DeepL desktop title helper';path=$launcher;type='stdio';allowed_extensions=@('page-text-extractor@example.local')} | ConvertTo-Json | Set-Content -Encoding ASCII $manifest
$key = 'HKCU:\Software\Mozilla\NativeMessagingHosts\page_text_extractor_deepl'
New-Item -Path $key -Force | Out-Null
Set-Item -Path $key -Value $manifest
Write-Host 'Registered. Keep this folder in place.'
