$ErrorActionPreference = 'Stop'
$deliveryRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$deliveryZip = Join-Path $deliveryRoot 'Art_Day02_Delivery.zip'
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$stream = [IO.File]::Open($deliveryZip, [IO.FileMode]::Create)
$archive = New-Object IO.Compression.ZipArchive($stream, [IO.Compression.ZipArchiveMode]::Create)
try {
  Get-ChildItem -LiteralPath $deliveryRoot -File -Recurse | ForEach-Object {
    $relative = $_.FullName.Substring($deliveryRoot.Length + 1).Replace('\','/')
    if ($relative -eq 'Art_Day02_Delivery.zip' -or $relative -match '^unity/(Library|Temp|Logs|UserSettings|Obj)/' -or $relative -match '\.blend1$' -or $relative -match '\.log$') { return }
    [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $_.FullName, ('Art_Day02/' + $relative), [IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }
} finally { $archive.Dispose(); $stream.Dispose() }
Get-Item -LiteralPath $deliveryZip | Select-Object FullName,Length
