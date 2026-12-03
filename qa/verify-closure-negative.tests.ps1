# Proves that the report verifier fails when the deployment inventory says
# something wrong.
#
#   pwsh -File qa/verify-closure-negative.tests.ps1
#
# It takes the live deployment inventory, writes three versions of it, and
# runs the whole report verifier against each:
#
#   the real one                              must pass
#   one with a deployment carrying the wrong source   must fail
#   one with a deployment nobody can inspect   must fail
#
# The point is not that the verifier says PASS today. It is that a verifier
# which has never been shown to fail is not known to be a verifier. The
# earlier version of this logic dropped any deployment whose commit was
# missing from the local clone -- `git merge-base --is-ancestor` fails for
# an unknown commit and for a known non-descendant alike, and the two
# failures were treated as the same answer -- so a deployment nobody could
# inspect was silently cleared and the check still passed.
#
# The broken inventories are built from the real repository: the wrong
# source is a real commit whose `src/` tree is genuinely different, and the
# uninspectable deployment names a commit that does not exist. Nothing is
# fabricated about the project's own history.
param(
  [switch]$Keep
)

$ErrorActionPreference = 'Continue'
$repo = Split-Path -Parent $PSScriptRoot
Set-Location $repo

$verifier = Join-Path $PSScriptRoot 'verify-closure-report.ps1'
$work = Join-Path ([System.IO.Path]::GetTempPath()) "knoux-negative-$([guid]::NewGuid().ToString('N'))"
New-Item -ItemType Directory -Force -Path $work | Out-Null

$FINAL = '917bf510b5519f9fba6081af247cef038a7cea7a'
$measuredTree = (git rev-parse "$FINAL`:src").Trim()
# A commit that contains the baseline and carries a genuinely different
# `src/` tree.
#
# The repository has thirty commits that descend from the baseline and
# every one of them carries the same `src/` tree -- the report merges
# changed no product source -- so there is no real commit that can stand
# for "a covered deployment with the wrong source", and one is built
# here: a commit object with the baseline as its parent and an older
# commit's content as its tree.
#
# `git commit-tree` creates an object and no ref. No branch, tag, index or
# working-tree file is touched and nothing in the project's history
# changes; the object is unreferenced, and git's own housekeeping may
# prune it at any time. What it buys is a covered deployment whose source
# is demonstrably not the measured source, built from this repository's
# own history rather than invented.
$olderRootTree = (git rev-parse '19d1516^{tree}').Trim()
$olderSrcTree = (git rev-parse '19d1516:src').Trim()
if ($olderSrcTree -eq $measuredTree) {
  Write-Output 'SETUP FAILED: the two commits have the same src tree'
  exit 1
}
$wrongSourceCommit = ("negative test: a covered deployment carrying different product source`n" | git commit-tree $olderRootTree -p $FINAL).Trim()
if (-not $wrongSourceCommit) {
  Write-Output 'SETUP FAILED: could not build the wrong-source commit'
  exit 1
}
Write-Output "  the wrong-source commit: $wrongSourceCommit (unreferenced, created for this test)"
Write-Output "  its src tree:           $((git rev-parse "$wrongSourceCommit`:src").Trim())"
Write-Output "  the measured tree:      $measuredTree"

function Invoke-Verifier([string]$inventory, [string]$label) {
  $output = pwsh -NoProfile -File $verifier -Deployments $inventory 2>&1 | Out-String
  $exit = $LASTEXITCODE
  $failed = @($output -split "`n" | Where-Object { $_ -match '^FAIL' } | ForEach-Object { $_.Trim() })
  [pscustomobject]@{
    Label = $label
    Exit = $exit
    Failed = $failed
    Summary = (($output -split "`n" | Where-Object { $_ -match '^claims:' }) -join '').Trim()
  }
}

Write-Output '=== capturing the live inventory ==='
$livePath = Join-Path $work 'live.json'
& pwsh -NoProfile -File $verifier -InventoryOut $livePath 2>&1 | Out-Null
if (-not (Test-Path $livePath)) {
  Write-Output 'SETUP FAILED: the verifier did not write the inventory it used'
  exit 1
}
$live = Get-Content $livePath -Raw | ConvertFrom-Json
$liveDeployments = @($live.deployments)
Write-Output "  deployments: $($liveDeployments.Count)"
$liveProduction = @($liveDeployments | Where-Object { $_.target -eq 'production' -and $_.gitSource -and $_.gitSource.ref -eq 'main' })
Write-Output "  production deployments from main: $($liveProduction.Count)"

# --- the broken inventories ------------------------------------------------

# One deployment carrying the wrong source. It is presented as a deployment
# of a commit that contains the baseline, so the invariant has to judge it --
# and its `src/` tree is not the measured one.
#
# The timestamp is old on purpose. The verifier also decides which
# deployment is the promoted one by taking the newest, and a broken
# deployment with a future timestamp would take that place and fail two
# claims instead of one. The failure under test is the source-integrity
# claim, and nothing else should fail alongside it.
$wrongSource = @($liveDeployments) + @([pscustomobject]@{
  uid = 'dpl_negative_wrong_source'
  target = 'production'
  readyState = 'READY'
  readySubstate = 'PROMOTED'
  createdAt = [int64]1
  gitSource = [pscustomobject]@{ ref = 'main'; sha = $wrongSourceCommit; type = 'github' }
})
$wrongPath = Join-Path $work 'wrong-source.json'
[System.IO.File]::WriteAllText($wrongPath, ([pscustomobject]@{ deployments = $wrongSource } | ConvertTo-Json -Depth 8), (New-Object System.Text.UTF8Encoding $false))

# One deployment nobody can inspect: a commit that does not exist, so the
# verifier cannot tell whether it is covered by the property. The earlier
# version dropped it and passed.
$uninspectable = @($liveDeployments) + @([pscustomobject]@{
  uid = 'dpl_negative_uninspectable'
  target = 'production'
  readyState = 'READY'
  readySubstate = 'PROMOTED'
  createdAt = [int64]1
  gitSource = [pscustomobject]@{ ref = 'main'; sha = '0000000000000000000000000000000000000000'; type = 'github' }
})
$uninspectablePath = Join-Path $work 'uninspectable.json'
[System.IO.File]::WriteAllText($uninspectablePath, ([pscustomobject]@{ deployments = $uninspectable } | ConvertTo-Json -Depth 8), (New-Object System.Text.UTF8Encoding $false))

Write-Output ''
Write-Output '=== the real inventory must pass ==='
$real = Invoke-Verifier $livePath 'the real inventory'
Write-Output "  exit=$($real.Exit)  $($real.Summary)"
$real.Failed | ForEach-Object { "      $($_.Trim())" }

Write-Output ''
Write-Output '=== a deployment carrying the wrong source must fail ==='
$wrong = Invoke-Verifier $wrongPath 'wrong source'
Write-Output "  exit=$($wrong.Exit)  $($wrong.Summary)"
$wrong.Failed | ForEach-Object { "      $($_.Trim())" }

Write-Output ''
Write-Output '=== a deployment nobody can inspect must fail ==='
$blind = Invoke-Verifier $uninspectablePath 'uninspectable'
Write-Output "  exit=$($blind.Exit)  $($blind.Summary)"
$blind.Failed | ForEach-Object { "      $($_.Trim())" }

# --- the verdicts ----------------------------------------------------------
$failures = @()
if ($real.Exit -ne 0) { $failures += 'the real inventory did not pass' }
if ($wrong.Exit -eq 0) { $failures += 'a deployment with the wrong source did not fail the verifier' }
if (-not ($wrong.Failed -join ' ') -match 'carries the measured source') {
  $failures += 'the wrong-source failure was not the source-integrity claim'
}
if ($blind.Exit -eq 0) { $failures += 'an uninspectable deployment did not fail the verifier' }
if (-not ($blind.Failed -join ' ') -match 'could be inspected') {
  $failures += 'the uninspectable failure was not the inspectability claim'
}

Write-Output ''
if ($failures.Count) {
  Write-Output 'NEGATIVE TESTS FAILED:'
  $failures | ForEach-Object { "  - $_" }
} else {
  Write-Output 'NEGATIVE TESTS PASSED:'
  Write-Output '  the real inventory passes'
  Write-Output '  a deployment carrying the wrong source fails the verifier'
  Write-Output '  a deployment nobody can inspect fails the verifier'
}

if (-not $Keep) { Remove-Item -Path $work -Recurse -Force -ErrorAction SilentlyContinue }
else { Write-Output "  (kept $work)" }

if ($failures.Count) { exit 1 }
exit 0
