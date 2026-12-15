$ErrorActionPreference = 'Stop'

function Get-Sha256Hex {
    param([Parameter(Mandatory=$true)][string]$LiteralPath)
    $stream = [System.IO.File]::OpenRead($LiteralPath)
    try {
        $sha = [System.Security.Cryptography.SHA256]::Create()
        try {
            return ([BitConverter]::ToString($sha.ComputeHash($stream))).Replace('-', '').ToLowerInvariant()
        }
        finally { $sha.Dispose() }
    }
    finally { $stream.Dispose() }
}
$pkg = 'C:\Users\day night\Downloads\KNOUX_BUILD_REFERENCE_RECOVERY_20261211\PACKAGE'
$active = Join-Path $pkg 'references'
$archive = Join-Path (Join-Path $pkg '_reference_archive') 'references_original_38_v4'
$stage = Join-Path $pkg 'references_v5_staging'
$manifestV4 = Join-Path $pkg 'MANIFEST.csv'

if (!(Test-Path -LiteralPath $active -PathType Container)) { throw "Active references folder not found: $active" }
if (Test-Path -LiteralPath $archive) { throw "Archive already exists; refusing to overwrite: $archive" }
if (Test-Path -LiteralPath $stage) { throw "Staging folder already exists; refusing to overwrite: $stage" }

$v4 = @(Import-Csv -LiteralPath $manifestV4)
$originalFiles = @(Get-ChildItem -LiteralPath $active -File)
if ($v4.Count -ne 38 -or $originalFiles.Count -ne 38) { throw "Unexpected source counts. Manifest=$($v4.Count), folder=$($originalFiles.Count). No files moved." }

$sourceProblems = @()
foreach ($row in $v4) {
    $sourcePath = Join-Path $active $row.file
    if (!(Test-Path -LiteralPath $sourcePath -PathType Leaf)) { $sourceProblems += "MISSING: $($row.file)"; continue }
    $actual = Get-Sha256Hex -LiteralPath $sourcePath
    $item = Get-Item -LiteralPath $sourcePath
    if ($actual -ne $row.sha256.ToLowerInvariant()) { $sourceProblems += "SHA256 mismatch: $($row.file)" }
    if ($item.Length -ne [int64]$row.bytes) { $sourceProblems += "Size mismatch: $($row.file)" }
}
$unlisted = @($originalFiles | Where-Object { $_.Name -notin $v4.file })
if ($sourceProblems.Count -or $unlisted.Count) { $sourceProblems; throw "Original source manifest validation failed. Nothing moved." }

$map = @(
    [pscustomobject]@{ route='/build'; activeFile='01-build-command-stage.png'; sourceName='KNOUX Build Command Stage.png'; sourceRole=''; purpose='Complete Build command stage and application hub' }
    [pscustomobject]@{ route='/build/platform'; activeFile='02-platform-command-hub.png'; sourceName='KNOUX One Platform Command Hub.png'; sourceRole=''; purpose='One Platform command hub and ecosystem map' }
    [pscustomobject]@{ route='/build/engineering'; activeFile='03-engineering-workspace.png'; sourceName='KNOUX Build Neon AI Workspace.png'; sourceRole=''; purpose='Integrated engineering and AI workspace' }
    [pscustomobject]@{ route='/build/terminal'; activeFile='04-terminal-workspace.png'; sourceName=''; sourceRole='Terminal'; purpose='Dedicated terminal workspace' }
    [pscustomobject]@{ route='/build/powershell'; activeFile='05-powershell-runtime.png'; sourceName='ChatGPT Image Dec 11, 2026, 02_23_26 AM-7.png'; sourceRole=''; purpose='Local engineering runtime and PowerShell tools' }
    [pscustomobject]@{ route='/build/providers'; activeFile='06-providers-orbit-router.png'; sourceName='KNOUX Cosmic Provider Router.png'; sourceRole=''; purpose='Provider constellation and selected-provider workspace' }
    [pscustomobject]@{ route='/build/ai/router'; activeFile='07-ai-routing-engine.png'; sourceName='02_Universal_Provider_Engine.png'; sourceRole=''; purpose='Universal provider and routing engine' }
    [pscustomobject]@{ route='/build/ai/models'; activeFile='08-model-orbit-selector.png'; sourceName='KNOUX Build Model Orbit Selector-6.png'; sourceRole=''; purpose='Model orbit, discovery and selection' }
    [pscustomobject]@{ route='/build/deployments'; activeFile='09-deployments-center.png'; sourceName=''; sourceRole='Deployments'; purpose='Deployment and release center' }
    [pscustomobject]@{ route='/build/settings'; activeFile='10-build-settings.png'; sourceName=''; sourceRole='Settings'; purpose='Build settings and device controls' }
    [pscustomobject]@{ route='/build/apps'; activeFile='11-app-generation-workspace.png'; sourceName='KNOUX Build Cosmic AI Workspace.png'; sourceRole=''; purpose='App generation, preview and code workspace' }
    [pscustomobject]@{ route='/build/services'; activeFile='12-services-platform-map.png'; sourceName='ChatGPT Image Dec 11, 2026, 02_23_29 AM-10.png'; sourceRole=''; purpose='Services relationship inside One Platform' }
    [pscustomobject]@{ route='/build/docs'; activeFile='13-docs-knowledge-center.png'; sourceName=''; sourceRole='Docs and Knowledge'; purpose='Docs and knowledge center' }
    [pscustomobject]@{ route='/build/pipeline'; activeFile='14-build-pipeline-orchestration.png'; sourceName='KNOUX Live Build Orchestration-10.png'; sourceRole=''; purpose='Live build pipeline and orchestration' }
    [pscustomobject]@{ route='/build/ai/arena'; activeFile='15-agent-intelligence-control.png'; sourceName='KNOUX Build Agent Intelligence Control-7.png'; sourceRole=''; purpose='Agent intelligence control workspace' }
)

if ($map.Count -ne 15) { throw "Expected 15 routes, got $($map.Count)." }
if (@($map.route | Sort-Object -Unique).Count -ne $map.Count) { throw 'Duplicate route mapping found.' }
if (@($map.activeFile | Sort-Object -Unique).Count -ne $map.Count) { throw 'Duplicate active filename found.' }

$resolved = @()
foreach ($entry in $map) {
    if ($entry.sourceName) {
        $row = @($v4 | Where-Object { $_.file -ceq $entry.sourceName })
    } else {
        $row = @($v4 | Where-Object { $_.visualRole -ceq $entry.sourceRole })
    }
    if ($row.Count -ne 1) { throw "Could not resolve exactly one source for route $($entry.route). Matches=$($row.Count), source=$($entry.sourceName), role=$($entry.sourceRole)" }
    $resolved += [pscustomobject]@{
        route = $entry.route
        activeFile = $entry.activeFile
        sourceName = $row[0].file
        bytes = [int64]$row[0].bytes
        width = [int]$row[0].width
        height = [int]$row[0].height
        sha256 = $row[0].sha256.ToLowerInvariant()
        visualRole = $entry.purpose
    }
}
if (@($resolved.sha256 | Sort-Object -Unique).Count -ne $resolved.Count) { throw 'Selected source SHA-256 values are not unique.' }

New-Item -ItemType Directory -Path (Split-Path $archive -Parent) -Force | Out-Null
Move-Item -LiteralPath $active -Destination $archive
try {
    New-Item -ItemType Directory -Path $stage | Out-Null
    foreach ($entry in $resolved) {
        $from = Join-Path $archive $entry.sourceName
        $to = Join-Path $stage $entry.activeFile
        Copy-Item -LiteralPath $from -Destination $to
        $copied = Get-Sha256Hex -LiteralPath $to
        if ($copied -ne $entry.sha256) { throw "Copied image hash mismatch: $($entry.activeFile)" }
    }

    $staged = @(Get-ChildItem -LiteralPath $stage -File)
    if ($staged.Count -ne 15) { throw "Staging folder must contain 15 images; found $($staged.Count)." }

    $manifestRows = foreach ($entry in $resolved) {
        [pscustomobject]@{
            route = $entry.route
            activeFile = $entry.activeFile
            sourceFile = $entry.sourceName
            bytes = $entry.bytes
            width = $entry.width
            height = $entry.height
            sha256 = $entry.sha256
            visualRole = $entry.visualRole
        }
    }
    $manifestRows | Export-Csv -LiteralPath (Join-Path $pkg 'MANIFEST_V5.csv') -NoTypeInformation -Encoding UTF8
    $hashLines = foreach ($entry in $resolved) { "$($entry.sha256)  references\$($entry.activeFile)" }
    Set-Content -LiteralPath (Join-Path $pkg 'MANIFEST_V5.sha256') -Value $hashLines -Encoding UTF8

    Move-Item -LiteralPath $stage -Destination $active

    $activeFiles = @(Get-ChildItem -LiteralPath $active -File)
    if ($activeFiles.Count -ne 15) { throw "Final references folder has $($activeFiles.Count) files, expected 15." }
    foreach ($entry in $resolved) {
        $p = Join-Path $active $entry.activeFile
        if (!(Test-Path -LiteralPath $p -PathType Leaf)) { throw "Final file missing: $($entry.activeFile)" }
        $h = Get-Sha256Hex -LiteralPath $p
        if ($h -ne $entry.sha256) { throw "Final hash mismatch: $($entry.activeFile)" }
    }

    $archiveFiles = @(Get-ChildItem -LiteralPath $archive -File)
    if ($archiveFiles.Count -ne 38) { throw "Archive contains $($archiveFiles.Count) originals; expected 38." }
    foreach ($row in $v4) {
        $p = Join-Path $archive $row.file
        if (!(Test-Path -LiteralPath $p -PathType Leaf)) { throw "Archived original missing: $($row.file)" }
        $h = Get-Sha256Hex -LiteralPath $p
        if ($h -ne $row.sha256.ToLowerInvariant()) { throw "Archived original changed: $($row.file)" }
    }

    [pscustomobject]@{
        Result = 'SUCCESS'
        OriginalFilesArchived = $archiveFiles.Count
        ActiveFiles = $activeFiles.Count
        UniqueActiveHashes = @($resolved.sha256 | Sort-Object -Unique).Count
        UnselectedOriginalsPreserved = $archiveFiles.Count - $activeFiles.Count
        ArchivePath = $archive
        ActivePath = $active
        Manifest = (Join-Path $pkg 'MANIFEST_V5.csv')
    } | Format-List
}
catch {
    Write-Error $_
    if (!(Test-Path -LiteralPath $active) -and (Test-Path -LiteralPath $archive)) {
        Move-Item -LiteralPath $archive -Destination $active
        Write-Warning 'Restored original references folder after failed curation.'
    }
    throw
}

