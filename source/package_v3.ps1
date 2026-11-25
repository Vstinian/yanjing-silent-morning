$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$artRootV3 = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../art_v3'))
$archivePathV3 = Join-Path $artRootV3 'Art_V3_Models.zip'
if (Test-Path -LiteralPath $archivePathV3) { throw 'The delivery archive already exists. Keep or rename it before rebuilding.' }
$archiveFilesV3 = @(Get-ChildItem -LiteralPath $artRootV3 -Recurse -File | Where-Object { $_.Extension -notin @('.blend1','.zip') } | Sort-Object FullName)
$archiveV3 = [IO.Compression.ZipFile]::Open($archivePathV3,[IO.Compression.ZipArchiveMode]::Create)
try {
  foreach ($assetV3 in $archiveFilesV3) {
    $entryV3 = $assetV3.FullName.Substring($artRootV3.Length + 1).Replace('\','/')
    [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archiveV3,$assetV3.FullName,$entryV3,[IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }
} finally { $archiveV3.Dispose() }
$verifiedV3 = [IO.Compression.ZipFile]::OpenRead($archivePathV3)
try {
  foreach ($requiredV3 in @('source/Yanjing_Art_V3_Library.blend','source/Yanjing_Art_V3_Assembly.blend','models/ENV_GATE_5M.glb','models/ENV_GATE_5M.fbx','README.txt','viewer.html')) {
    if ($null -eq $verifiedV3.GetEntry($requiredV3)) { throw ('Missing required archive entry: ' + $requiredV3) }
  }
  if ($verifiedV3.Entries.Count -ne $archiveFilesV3.Count) { throw 'Archive entry count mismatch.' }
  [PSCustomObject]@{archive=$archivePathV3;files=$verifiedV3.Entries.Count;bytes=(Get-Item -LiteralPath $archivePathV3).Length} | ConvertTo-Json
} finally { $verifiedV3.Dispose() }
