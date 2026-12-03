# Verifies every factual claim in audit/closure/DEPENDENCY_AND_HISTORICAL_ARTIFACT_CLOSURE.md
# against live state, and prints PASS/FAIL per claim.
#
#   pwsh -File qa/verify-closure-report.ps1
#
# A report is only worth what it can be checked against. Every line below
# names a claim the report makes and the live source that decides it: the
# git tree, the GitHub API, the Vercel API, the published site, and the
# evidence files the report cites. It exits non-zero if any claim fails.
$ErrorActionPreference = 'Continue'

$repo = Split-Path -Parent $PSScriptRoot
$workspace = Split-Path -Parent $repo
Set-Location $repo

$FINAL = '917bf510b5519f9fba6081af247cef038a7cea7a'
$DEPLOY = 'dpl_EoNTTvhWnPWKxGNgC2g8T4vuYm6H'
$results = @()

function Check($label, $expected, $actual) {
  $script:results += [pscustomobject]@{ Claim = $label; Expected = "$expected"; Actual = "$actual"; Ok = "$expected" -eq "$actual" }
}

# --- the repository state -------------------------------------------------
$originMain = (git rev-parse origin/main).Trim()
Check 'origin/main is the merge commit' $FINAL $originMain

$tree = (git rev-parse "$FINAL^{tree}").Trim()
$branchTree = (git rev-parse '2178cbed^{tree}').Trim()
Check 'the merged tree equals the reviewed branch head tree' $branchTree $tree

# --- the dependency closure ----------------------------------------------
$closure = node qa/verify-dependency-closure.mjs --ref main 2>&1 | Out-String
if ($closure -match 'checks:\s*(\d+)\s+passed:\s*(\d+)\s+failed:\s*(\d+)') {
  Check 'the closure harness passes every check' '27 27 0' "$($Matches[1]) $($Matches[2]) $($Matches[3])"
} else { Check 'the closure harness passes every check' '27 27 0' 'could not parse' }

# --- the advisory ---------------------------------------------------------
$alert = gh api 'repos/daynightae-cmyk/knoux-store/dependabot/alerts/37' 2>&1 | ConvertFrom-Json
Check 'alert #37 is fixed' 'fixed' $alert.state
Check 'alert #37 was not dismissed' '' $alert.dismissed_at
$openAlerts = @((gh api 'repos/daynightae-cmyk/knoux-store/dependabot/alerts?state=open&per_page=100' 2>&1 | Out-String | ConvertFrom-Json)).Count
Check 'no Dependabot alert is open' 0 $openAlerts

# --- ws on main -----------------------------------------------------------
$bridgeLock = git show 'main:bridge/package-lock.json' 2>&1 | Out-String
if ($bridgeLock -match '"node_modules/ws":\s*\{[^}]*"version":\s*"([^"]+)"') {
  Check 'main resolves ws to the patched release' '8.23.0' $Matches[1]
} else { Check 'main resolves ws to the patched release' '8.23.0' 'could not parse' }
$bridgePkg = git show 'main:bridge/package.json' 2>&1 | Out-String
if ($bridgePkg -match '"ws":\s*"([^"]+)"') { Check 'main declares the patched ws range' '^8.23.0' $Matches[1] }
else { Check 'main declares the patched ws range' '^8.23.0' 'could not parse' }

# --- the deployment -------------------------------------------------------
$deployment = $null
for ($attempt = 1; $attempt -le 4 -and -not $deployment; $attempt++) {
  $api = npx vercel api '/v6/deployments?projectId=prj_myQWIm9ryXpY27vnpRDw1TJ92SXQ&limit=25' 2>&1 | Out-String
  try {
    $deployment = ($api | ConvertFrom-Json).deployments | Where-Object { $_.uid -eq $DEPLOY }
  } catch { $deployment = $null }
  if (-not $deployment) { Start-Sleep -Seconds 10 }
}
Check 'the deployment exists' '1' $(if ($deployment) { 1 } else { 0 })
if ($deployment) {
  Check 'the deployment was built from the merge commit' $FINAL $deployment.gitSource.sha
  Check 'the deployment targets production' 'production' $deployment.target
  Check 'the deployment is ready and promoted' 'READY PROMOTED' "$($deployment.readyState) $($deployment.readySubstate)"
  Check 'the deployment came from main' 'main' $deployment.gitSource.ref
} else {
  Check 'the deployment was built from the merge commit' $FINAL 'unknown'
  Check 'the deployment targets production' 'production' 'unknown'
  Check 'the deployment is ready and promoted' 'READY PROMOTED' 'unknown'
  Check 'the deployment came from main' 'main' 'unknown'
}

# --- the production smoke -------------------------------------------------
$smoke = Get-Content 'qa/production/20261203-0554/production-smoke.json' -Raw | ConvertFrom-Json
Check 'the production smoke verdict' 'PASS' $smoke.verdict
Check 'the smoke measured 12 routes at 2 viewports' '12 2' "$(@($smoke.routes).Count) $(@($smoke.routes[0].viewports).Count)"
$bad = @($smoke.routes | ForEach-Object { $_.viewports } | Where-Object { $_.status -ne 200 -or $_.overflow -gt 1 -or $_.pageErrors.Count -gt 0 })
Check 'every smoke measurement is a 200 with no overflow and no page error' 0 $bad.Count
Check 'every anonymous read endpoint refused' 10 (@($smoke.refusals | Where-Object { $_.refused }).Count)
Check 'the smoke named the deployment commit' $FINAL $smoke.expectedSha

# --- the visual matrix ----------------------------------------------------
$matrix = Get-Content 'references/visual-v4-verified/after/capture-matrix.json' -Raw | ConvertFrom-Json
Check 'the visual matrix has every record' 408 (@($matrix.records).Count)
Check 'the visual matrix names its commit' '6a4e3c0641e6b42b91fecbb32c5f932b3e897784' $matrix.head
$mBad = @($matrix.records | Where-Object { $_.status -ne 200 -or $_.overflow -gt 0 -or $_.pageErrors.Count -gt 0 -or $_.cssIntegrity -ne 'PASS' })
Check 'every visual record is a 200 with no overflow, no page error and a matched stylesheet' 0 $mBad.Count

# --- the local suite logs -------------------------------------------------
$routeFail = @((Get-Content 'qa/overflow/routes-full-run.log' | Select-String -Pattern '^\s+x\s+\d+')).Count
Check 'the routes suite log records no failure' 0 $routeFail
$a11y = Get-Content 'qa/overflow/a11y-isolated.log' | Select-Object -Last 3 | Out-String
if ($a11y -match '(\d+) passed') { Check 'the accessibility suite log records its pass count' '135' $Matches[1] }
else { Check 'the accessibility suite log records its pass count' '135' 'could not parse' }

# --- CodeQL ---------------------------------------------------------------
$qa = @((gh api 'repos/daynightae-cmyk/knoux-store/code-scanning/alerts?ref=refs/heads/main&state=open&per_page=100' 2>&1 | Out-String | ConvertFrom-Json))
Check 'the open CodeQL alert count' 27 $qa.Count
Check 'no CodeQL alert is an error' 0 (@($qa | Where-Object { $_.rule.severity -eq 'error' }).Count)
$srcAlerts = @($qa | Where-Object { $_.most_recent_instance.location.path -like 'src/*' })
Check 'the alerts in shipped source' 3 $srcAlerts.Count
$race = @((gh api 'repos/daynightae-cmyk/knoux-store/code-scanning/alerts?ref=refs/heads/main&per_page=100' 2>&1 | Out-String | ConvertFrom-Json) | Where-Object { $_.rule.id -eq 'js/file-system-race' -and $_.most_recent_instance.location.path -like 'src/*' })
Check 'the file-system race finding is fixed' 'fixed' $race.state
Check 'the file-system race finding was not dismissed' '' $race.dismissed_at

# --- the pull requests and their branches ---------------------------------
$closed = 0
foreach ($n in @(144, 145, 146, 147, 150, 151)) {
  if ((gh pr view $n --json state --jq '.state' 2>&1) -eq 'CLOSED') { $closed++ }
}
Check 'all six Dependabot pull requests are closed' 6 $closed
$remote = (git ls-remote --heads origin 2>&1 | Out-String)
$missing = 0
foreach ($b in @('dependabot/npm_and_yarn/bridge/ws-8.23.0','dependabot/npm_and_yarn/dependencies-edd453eff8','dependabot/pip/dependencies-e5d55da60f','dependabot/pip/polars-2.2.0','dependabot/pip/pymupdf-2.2','dependabot/uv/gateway/dependencies-1eeb8e6a3d')) {
  if ($remote -notmatch [regex]::Escape($b)) { $missing++ }
}
Check 'all six Dependabot branches are still on the remote' 0 $missing

# --- the preserved history ------------------------------------------------
$tags = @(git tag -l 'archive/branch/*')
Check 'the archive branch tags are intact' 61 $tags.Count
foreach ($t in @('archive/branch/traycer/amber-dolphin','archive/branch/traycer/knoux-store-plucky-puma','archive/branch/traycer/knoux-store-smart-elk','archive/branch/traycer/knoux-store-smart-owl','archive/branch/integration/dependency-closure-pre-rebase')) {
  $sha = git rev-parse $t 2>&1
  Check "the tag $t exists" '1' $(if ($sha -match '^[0-9a-f]{40}$') { 1 } else { 0 })
}
$preserved = @(git for-each-ref --format='%(refname)' refs/recovery refs/knoux-preserve).Count
Check 'the preserved recovery refs are intact' 37 $preserved
Check 'the worktrees are intact' 4 @(git worktree list).Count
$empty = (Get-ChildItem (Join-Path $workspace 'qa-reconciliation-8f1dca6') -Force -ErrorAction SilentlyContinue | Measure-Object).Count
Check 'the empty reconciliation directory is still there' 0 $empty
Check 'the scratch copy is still there' 1 $(if (Test-Path (Join-Path $workspace 'buildv3-parity')) { 1 } else { 0 })
Check 'the stray parent lockfile is still there' 1 $(if (Test-Path (Join-Path $workspace 'package-lock.json')) { 1 } else { 0 })

# --- the report itself ----------------------------------------------------
$report = 'audit/closure/DEPENDENCY_AND_HISTORICAL_ARTIFACT_CLOSURE.md'
Check 'the closure report exists' 1 $(if (Test-Path $report) { 1 } else { 0 })
$reportText = Get-Content $report -Raw
Check 'the report has no unfilled placeholder' 0 ([regex]::Matches($reportText, '__[A-Z_]+__')).Count
Check 'the report names the merge commit' 1 $(if ($reportText -match [regex]::Escape($FINAL)) { 1 } else { 0 })
Check 'the report names the deployment' 1 $(if ($reportText -match [regex]::Escape($DEPLOY)) { 1 } else { 0 })
Check 'the historical closure report was not overwritten' 1 $(if (Test-Path 'audit/closure/FINAL_CLOSURE_REPORT.md') { 1 } else { 0 })

Write-Output ''
$results | ForEach-Object {
  "{0}  {1,-62} expected={2}  actual={3}" -f $(if ($_.Ok) { 'PASS' } else { 'FAIL' }), $_.Claim, $_.Expected, $_.Actual
}
$failed = @($results | Where-Object { -not $_.Ok })
Write-Output ''
Write-Output ("claims: {0}   passed: {1}   failed: {2}" -f $results.Count, ($results.Count - $failed.Count), $failed.Count)
if ($failed.Count) { exit 1 }
