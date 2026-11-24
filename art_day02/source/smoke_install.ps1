$ErrorActionPreference = 'Stop'
$testRepoDay2 = Join-Path $env:TEMP ('yanjing-art-day02-check-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $testRepoDay2 | Out-Null
Set-Content -LiteralPath (Join-Path $testRepoDay2 'package.json') -Value '{}' -Encoding UTF8
$installerDay2 = Join-Path $PSScriptRoot '../Install-ArtDay02.ps1'
& $installerDay2 -RepoPath $testRepoDay2 | Out-Null
$installedDay2 = Join-Path $testRepoDay2 'public/assets/yanjing-day02'
foreach ($relative in @('models/CHR_STONE_LION.glb','models/PROP_WINDWHEEL.fbx','source/layout_day01.json','asset_manifest.json','scene_placements.json')) {
  if (!(Test-Path -LiteralPath (Join-Path $installedDay2 $relative))) { throw ('Missing install file: ' + $relative) }
}
$refusedOverwriteDay2 = $false
try { & $installerDay2 -RepoPath $testRepoDay2 | Out-Null } catch { $refusedOverwriteDay2 = $_.Exception.Message -like '*Destination already exists*' }
if (!$refusedOverwriteDay2) { throw 'Installer failed to refuse an existing destination.' }
$reportDay2 = @{ passed=$true; actualProgramRepositoryTested=$false; checks=@('Recognised isolated web project','Copied models and canonical layout','Refused existing destination'); fixture=$testRepoDay2 }
$reportDay2 | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $PSScriptRoot '../docs/install_validation.json') -Encoding UTF8
Write-Output 'INSTALL_SMOKE_CHECK_PASSED (isolated temporary web project only)'
