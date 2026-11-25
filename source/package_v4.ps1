$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$artRootV4 = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../art_v4'))
$archivePathV4 = Join-Path $artRootV4 'Art_V4_Mountain_City.zip'
if (Test-Path -LiteralPath $archivePathV4) { throw 'An archive already exists. Keep or rename it before rebuilding.' }
$filesV4 = @(Get-ChildItem -LiteralPath $artRootV4 -Recurse -File | Where-Object { $_.Extension -notin @('.blend1','.zip') } | Sort-Object FullName)
$archiveV4 = [IO.Compression.ZipFile]::Open($archivePathV4,[IO.Compression.ZipArchiveMode]::Create)
try {
  foreach ($fileV4 in $filesV4) {
    $entryV4 = $fileV4.FullName.Substring($artRootV4.Length+1).Replace('\','/')
    [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archiveV4,$fileV4.FullName,$entryV4,[IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }
} finally { $archiveV4.Dispose() }
$checkV4 = [IO.Compression.ZipFile]::OpenRead($archivePathV4)
try {
  foreach ($requiredV4 in @('source/Yanjing_Mountain_City_Editable.blend','source/Yanjing_V4_Game_Assembly.blend','models/ENV_MOUNTAIN_FOUNDATION.glb','models/ENV_DISTANT_CITY.fbx','README.txt','renders/GAME_CAM01.png')) {
    if ($null -eq $checkV4.GetEntry($requiredV4)) { throw ('Missing archive entry: '+$requiredV4) }
  }
  if ($checkV4.Entries.Count -ne $filesV4.Count) { throw 'Archive entry count differs from source' }
  [PSCustomObject]@{archive=$archivePathV4;files=$checkV4.Entries.Count;bytes=(Get-Item -LiteralPath $archivePathV4).Length} | ConvertTo-Json
} finally { $checkV4.Dispose() }
