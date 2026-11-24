param([Parameter(Mandatory=$true)][string]$RepoPath)
$ErrorActionPreference = 'Stop'
$repo = [IO.Path]::GetFullPath($RepoPath)
if (!(Test-Path -LiteralPath $repo -PathType Container)) { throw 'Project directory does not exist.' }
if ((Test-Path -LiteralPath (Join-Path $repo 'Assets')) -and (Test-Path -LiteralPath (Join-Path $repo 'ProjectSettings'))) {
  $subdir = 'Assets/YanjingArt/Day02'
} elseif (Test-Path -LiteralPath (Join-Path $repo 'project.godot')) {
  $subdir = 'art/yanjing-day02'
} elseif (Test-Path -LiteralPath (Join-Path $repo 'package.json')) {
  $subdir = 'public/assets/yanjing-day02'
} else { throw 'No Unity, Godot or web project found. Select the directory containing Assets/ProjectSettings, project.godot, or package.json.' }
$target = [IO.Path]::GetFullPath((Join-Path $repo $subdir))
if (!$target.StartsWith($repo + [IO.Path]::DirectorySeparatorChar)) { throw 'Invalid destination.' }
if (Test-Path -LiteralPath $target) { throw 'Destination already exists; review it before installing this version. Nothing was overwritten.' }
New-Item -ItemType Directory -Path $target -Force | Out-Null
foreach ($name in @('models','symbols','textures','unity')) {
  $source = Join-Path $PSScriptRoot $name
  if (Test-Path -LiteralPath $source) { Copy-Item -LiteralPath $source -Destination $target -Recurse }
}
foreach ($name in @('asset_manifest.json','scene_placements.json')) { Copy-Item -LiteralPath (Join-Path $PSScriptRoot $name) -Destination $target }
New-Item -ItemType Directory -Path (Join-Path $target 'source') -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'source/layout_day01.json') -Destination (Join-Path $target 'source')
Write-Output ('Installed assets to: ' + $target)
Write-Output 'This installs art only; it does not change scenes, game scripts, collisions or Git history.'
