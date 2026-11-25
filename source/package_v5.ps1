$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$artRootV5 = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../art_v5'))
$archivePathV5 = Join-Path $artRootV5 'Art_V5_Painted_City.zip'
if (Test-Path -LiteralPath $archivePathV5) { throw 'Archive already exists; preserve it before rebuilding.' }
$filesV5 = @(Get-ChildItem -LiteralPath $artRootV5 -Recurse -File | Where-Object { $_.Extension -notin @('.blend1','.zip') } | Sort-Object FullName)
$zipV5 = [IO.Compression.ZipFile]::Open($archivePathV5,[IO.Compression.ZipArchiveMode]::Create)
try {
 foreach ($fileV5 in $filesV5) {
  $entryV5 = $fileV5.FullName.Substring($artRootV5.Length+1).Replace('\','/')
  [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zipV5,$fileV5.FullName,$entryV5,[IO.Compression.CompressionLevel]::Optimal) | Out-Null
 }
} finally { $zipV5.Dispose() }
$checkV5 = [IO.Compression.ZipFile]::OpenRead($archivePathV5)
try {
 foreach ($requiredV5 in @('backgrounds/stage01_city.png','backgrounds/stage02_city.png','backgrounds/stage03_city.png','textures/cliff_ink.png','source/Yanjing_V5_Painted_City.blend','source/generation_prompts.json','docs/continuity_plan.json','README.txt')) {
  if ($null -eq $checkV5.GetEntry($requiredV5)) { throw ('Missing asset: '+$requiredV5) }
 }
 if ($checkV5.Entries.Count -ne $filesV5.Count) { throw 'Archive entry count mismatch' }
 [PSCustomObject]@{archive=$archivePathV5;files=$checkV5.Entries.Count;bytes=(Get-Item -LiteralPath $archivePathV5).Length} | ConvertTo-Json
} finally { $checkV5.Dispose() }
