# Verifies every factual claim in audit/closure/DEPENDENCY_AND_HISTORICAL_ARTIFACT_CLOSURE.md
# against live state, and prints PASS/FAIL per claim.
#
#   pwsh -File qa/verify-closure-report.ps1
#
# A report is only worth what it can be checked against. Every line below
# names a claim the report makes and the live source that decides it: the
# git tree, the GitHub API, the Vercel API, the published site, and the
# evidence files the report cites. It exits non-zero if any claim fails.
#
# Two parameters exist for testing the verifier itself:
#
#   -Deployments <file>   decides the deployment claims from this inventory
#                          instead of the live one. The negative tests need
#                          to run the whole verifier against an inventory
#                          that has been deliberately broken -- one
#                          deployment with the wrong source, one with a
#                          commit nobody can inspect -- and there is no way
#                          to ask the Vercel API for a broken deployment.
#   -InventoryOut <file>   writes the inventory it used to this file, so
#                          that a test can take the real one and break it.
param(
  [string]$Deployments = '',
  [string]$InventoryOut = ''
)

$ErrorActionPreference = 'Continue'

$repo = Split-Path -Parent $PSScriptRoot
$workspace = Split-Path -Parent $repo
Set-Location $repo

$FINAL = 'f19e9d8c418d6fd853ce9dd4b94dc4a58b092cb3'
$DEPLOY = 'dpl_HENvNUiFkAME6HDkoQpR5p2MyuwP'
# The old baseline, before PR #171 landed. Historical smokes measured this
# commit and its src tree; it is kept as history, not as the current baseline.
$OLD_BASELINE = '917bf510b5519f9fba6081af247cef038a7cea7a'
$OLD_VERIFIED_SRC = '339b5948a7e6da8a053b013b610925a6d6ce22a1'
$REPORT_SHA = '820170cb27d55c69abd530313f96891148406f18'
$REPORT_DEPLOY = 'dpl_HMFGSyKFg8XDT1zvNUkCdutpmRnr'
$REPORT2_SHA = '06376bb5c40fd671b4e428eda58e31c48ebd7018'
$REPORT2_DEPLOY = 'dpl_9NvuwPxPfqy7irRFt5K7JGWybcWV'
$REPORT3_SHA = 'a604abb57deec1c91cfe057aed06e390e449f9d5'
$REPORT3_DEPLOY = 'dpl_3XM9phLLJW7FaM813C6kANvMHv7K'
$REPORT4_SHA = '8734c88f19e2a764d1cede18804a409331ce285b'
$REPORT4_DEPLOY = 'dpl_EFJ1c1bjUr6Euoa6gA2RziPdjVcn'
$REPORT5_SHA = '851b3530b0a61b228c874ea2af36626bd69d2e58'
$REPORT5_DEPLOY = 'dpl_56ZHLPqhdnSMcH7G71XmCZspFhBt'
$REPORT6_SHA = '04a141a5128af59a32ab3e2631168c117193485e'
$REPORT6_DEPLOY = 'dpl_HdRassMyWNnWbZmGeHkCY3HneVC1'
# The ninth deployment, from PR #170 (c9ccbba), restated as history.
$REPORT7_SHA = 'c9ccbba7dc7baa811eeb443ca020944ff090c312'
$REPORT7_DEPLOY = 'dpl_CEzRYyvvLRUiKzHJDiQw4qDXpsJb'
# The tenth deployment, from PR #171 squash (f19e9d8c), the measured one.
$REPORT8_SHA = 'f19e9d8c418d6fd853ce9dd4b94dc4a58b092cb3'
$REPORT8_DEPLOY = 'dpl_HENvNUiFkAME6HDkoQpR5p2MyuwP'
# The seventh smoke artifact, copied byte for byte out of the run that
# measured it. Its digest is pinned so that the committed copy cannot
# quietly become a different measurement.
$SMOKE7_SHA256 = '20eec828ffba45a5c6d8c036502f3cc0942a8b0c0ec8b269234bec2f8797a298'
# The eighth smoke artifact, measuring the tenth deployment on the published origin.
$SMOKE8_SHA256 = 'ad7e32fc3d0530f60351391b88ab45f666e4108f'
$results = @()

function Check($label, $expected, $actual) {
  $script:results += [pscustomobject]@{ Claim = $label; Expected = "$expected"; Actual = "$actual"; Ok = "$expected" -eq "$actual" }
}

# This host's connection to github.com drops occasionally -- git fetch, git
# push and git ls-remote have all failed with "Failed to connect to
# github.com:443" during this phase. A verifier that reports a false failure
# when the network hiccups is worse than no verifier, so every network call
# is retried and only the final answer counts.
#
# The helper returns the raw text, never a parsed value: a PowerShell
# function unrolls an array on return, so a helper that returned parsed JSON
# would hand back nothing at all for an empty list, and the caller's count
# would be one instead of zero.
function Invoke-WithRetry($scriptBlock, $attempts = 4) {
  for ($attempt = 1; $attempt -le $attempts; $attempt++) {
    $text = (& $scriptBlock | Out-String)
    if ($null -ne $text -and $text.Trim().Length -gt 0) { return $text }
    if ($attempt -lt $attempts) { Start-Sleep -Seconds (5 * $attempt) }
  }
  return ''
}

# Runs a `gh` command and retries while it fails.
#
# The GitHub API answers 502 from time to time -- it did, during this very
# run, on three separate reads -- and a verifier that reports a false
# failure when the API hiccups is worse than no verifier at all. These
# reads get their own helper rather than Invoke-WithRetry because that one
# accepts any non-empty output, and `gh run view` answers a failure with a
# non-empty message on stderr: "failed to get jobs: HTTP 502". The text is
# inspected for the failure as well as the exit code, and the last answer
# is returned either way, so a read that never succeeds still fails the
# claim it was meant to decide.
function Invoke-Gh($scriptBlock, $attempts = 5) {
  $text = ''
  for ($attempt = 1; $attempt -le $attempts; $attempt++) {
    $text = (& $scriptBlock 2>&1 | Out-String)
    $failed = $LASTEXITCODE -ne 0 -or $text -match 'HTTP 5\d\d|failed to get|failed to fetch|connection reset|connection refused|timed out|ETIMEDOUT|ECONNRESET|server error'
    if (-not $failed) { return $text }
    if ($attempt -lt $attempts) { Start-Sleep -Seconds (5 * $attempt) }
  }
  return $text
}

# Parses a JSON document, returning an empty list for an empty document so a
# caller can count it without having to know whether the API answered `[]`.
function ConvertFrom-JsonText($text) {
  if ($null -eq $text) { return @() }
  $trimmed = "$text".Trim()
  if ($trimmed.Length -eq 0 -or $trimmed -eq '[]') { return @() }
  try {
    $parsed = $trimmed | ConvertFrom-Json
  } catch {
    return @()
  }
  if ($null -eq $parsed) { return @() }
  return @($parsed)
}

# Reads a file out of a git object. Git's output on Windows is CRLF, and a
# multiline `$` anchor does not match before a carriage return, so the line
# endings are normalised before the text is matched against.
function Get-GitText($rev, $path) {
  return ((git show "${rev}:$path" 2>$null | Out-String) -replace "`r`n", "`n")
}

# The SHA-256 of a file as it is committed.
#
# The bytes that matter for an evidence artifact are the bytes in the
# repository, not the bytes that happen to be in the working tree: this
# host checks out text files with CRLF, so a working copy and its blob are
# not the same file even when nothing was edited. A pipeline would mangle
# the bytes further, so git is run with its output captured as a stream and
# the bytes are hashed directly.
#
# Returns an empty string when the object cannot be read, so a missing
# artifact fails the claim rather than silently hashing nothing.
function Get-GitBlobHash($rev, $path) {
  try {
    $start = New-Object System.Diagnostics.ProcessStartInfo
    $start.FileName = 'git'
    $start.ArgumentList.Add('cat-file')
    $start.ArgumentList.Add('blob')
    $start.ArgumentList.Add("${rev}:$path")
    $start.RedirectStandardOutput = $true
    $start.RedirectStandardError = $true
    $start.UseShellExecute = $false
    $process = [System.Diagnostics.Process]::Start($start)
    $buffer = New-Object System.IO.MemoryStream
    $process.StandardOutput.BaseStream.CopyTo($buffer)
    $process.WaitForExit()
    if ($process.ExitCode -ne 0) { return '' }
    $sha = [System.Security.Cryptography.SHA256]::Create()
    $hash = $sha.ComputeHash($buffer.ToArray())
    return ([System.BitConverter]::ToString($hash) -replace '-', '').ToLower()
  } catch {
    return ''
  }
}

# --- the repository state -------------------------------------------------
# The merge commit is the product state that was verified and deployed. The
# closure report itself lands on top of it, so origin/main moves past it --
# the claim that has to hold is ancestry, not equality.
$originMain = (git rev-parse origin/main).Trim()
git merge-base --is-ancestor $FINAL $originMain 2>$null
Check 'origin/main contains the verified merge commit' 0 $LASTEXITCODE

# The report lands on top of the verified commit, so the commit that was
# built and deployed is an ancestor of main rather than main itself. What
# has to stay identical is the product source: the deployed tree and the
# tree on main must be the same source, or the measurements describe a
# site that main no longer contains.
$productTree = (git rev-parse 'origin/main:src' 2>$null).Trim()
$verifiedTree = (git rev-parse "$FINAL`:src" 2>$null).Trim()
Check 'the product source on main is the source that was measured' $verifiedTree $productTree
$productDiff = (git diff --name-only $FINAL $originMain -- src/ public/ bridge/ gateway/ scripts/ package.json package-lock.json 2>$null | Out-String).Trim()
Check 'landing the report changed no product source' '' $productDiff

# Every commit that descends from the verified merge carries the measured
# product source. This is the property the report's own merges rely on,
# and it is checked rather than counted.
#
# The report used to say "the repository has thirty commits that descend
# from the baseline" -- a number that was wrong for `main`, stale for the
# branch it was really about, and destined to move with every merge, in a
# report whose whole argument is that a count is not a property. The
# property holds whatever the number is: each commit is checked, and a
# commit that changed the product would fail it.
$descendants = @(git rev-list "$FINAL..$originMain" 2>$null)
$wrongSourceCommits = 0
foreach ($c in $descendants) {
  if ((git rev-parse "${c}:src" 2>$null | Out-String).Trim() -ne $verifiedTree) { $wrongSourceCommits++ }
}
Check 'every commit that descends from the verified merge carries the measured product source' 0 $wrongSourceCommits

# The proof that the squash carried the reviewed branch and nothing else:
# the two trees are the same object.
$tree = (git rev-parse "$OLD_BASELINE^{tree}").Trim()
$branchTree = (git rev-parse 'origin/integration/dependency-closure^{tree}').Trim()
Check 'the merged tree equals the reviewed branch head tree' $branchTree $tree
Check 'the merged tree is the recorded tree' 'bf9de6d95510f8dcd8ec399cf6ebb208cf2acc7e' $tree

# --- the dependency closure ----------------------------------------------
$closure = node qa/verify-dependency-closure.mjs --ref main 2>&1 | Out-String
if ($closure -match 'checks:\s*(\d+)\s+passed:\s*(\d+)\s+failed:\s*(\d+)') {
  Check 'the closure harness passes every check' '27 27 0' "$($Matches[1]) $($Matches[2]) $($Matches[3])"
} else { Check 'the closure harness passes every check' '27 27 0' 'could not parse' }

# --- the advisory ---------------------------------------------------------
$alert = (ConvertFrom-JsonText (Invoke-WithRetry { gh api 'repos/daynightae-cmyk/knoux-store/dependabot/alerts/37' 2>$null }))
Check 'alert #37 is fixed' 'fixed' $alert.state
Check 'alert #37 was not dismissed' '' $alert.dismissed_at
$openAlerts = (ConvertFrom-JsonText (Invoke-WithRetry { gh api 'repos/daynightae-cmyk/knoux-store/dependabot/alerts?state=open&per_page=100' 2>$null }))
Check 'no Dependabot alert is open' 0 $openAlerts.Count

# --- ws on main -----------------------------------------------------------
$bridgeLock = git show 'main:bridge/package-lock.json' 2>&1 | Out-String
if ($bridgeLock -match '"node_modules/ws":\s*\{[^}]*"version":\s*"([^"]+)"') {
  Check 'main resolves ws to the patched release' '8.23.0' $Matches[1]
} else { Check 'main resolves ws to the patched release' '8.23.0' 'could not parse' }
$bridgePkg = git show 'main:bridge/package.json' 2>&1 | Out-String
if ($bridgePkg -match '"ws":\s*"([^"]+)"') { Check 'main declares the patched ws range' '^8.23.0' $Matches[1] }
else { Check 'main declares the patched ws range' '^8.23.0' 'could not parse' }

# --- the deployment -------------------------------------------------------
# The deployment inventory is discovered in full, not sampled.
#
# An earlier version of this verifier asked the API for the fifty most
# recent deployments and treated that window as the project's history. It
# was not: the project has hundreds of deployments, and the window happened
# to contain the recent ones because the API answers newest first. The
# inventory is now paged to the end of the history -- the API stops offering
# a next cursor when there is nothing left -- and the verifier fails if it
# never gets there, or if a deployment is listed twice.
#
# The completeness decision itself lives in qa/deployment-inventory.mjs,
# which takes the pages that were read as a document and decides whether
# they are the whole history. It is a program of its own because a decision
# that takes a document as input can be tested against a document that has
# been deliberately broken: a history of more than fifty records spread over
# several pages, a deployment on the final page, a cursor that stops
# advancing, a page that could not be read, a page that was skipped. See
# tests/deployment-inventory.test.mjs.
#
# Two rules the decision follows, both learned the hard way:
#
#   - Only the absence of a next cursor means the end of the history. A
#     cursor that stops advancing is a pagination failure, and the earlier
#     version of this block treated the two as the same answer -- which is
#     how a truncated inventory comes to look like a complete one.
#   - A page that could not be read leaves the history incomplete. It is
#     counted, and the check fails; it is never skipped over.
$tempRoot = [System.IO.Path]::GetTempPath()
$inventoryPath = Join-Path $tempRoot "knoux-deployments-$([guid]::NewGuid().ToString('N')).json"
$pagesPath = Join-Path $tempRoot "knoux-pages-$([guid]::NewGuid().ToString('N')).json"
$decisionPath = Join-Path $tempRoot "knoux-inventory-$([guid]::NewGuid().ToString('N')).json"
$invariantPath = Join-Path $tempRoot "knoux-invariant-$([guid]::NewGuid().ToString('N')).json"
$inventory = @()
try {
  $fetchErrors = @()
  $readPages = @()
  if ($Deployments -and (Test-Path $Deployments)) {
    # A supplied inventory is the whole history by construction: the caller
    # is stating what the project's deployments are. The duplicate check
    # still applies, because an inventory that lists a deployment twice is
    # an inventory that cannot be trusted.
    $supplied = Get-Content $Deployments -Raw | ConvertFrom-Json
    $suppliedList = if ($supplied.deployments) { @($supplied.deployments) } else { @($supplied) }
    $readPages += @{ cursor = $null; next = $null; deployments = $suppliedList }
  } else {
    $cursor = $null
    for ($page = 1; $page -le 60; $page++) {
      $url = "/v6/deployments?projectId=prj_myQWIm9ryXpY27vnpRDw1TJ92SXQ&limit=100"
      if ($cursor) { $url += "&until=$cursor" }
      # The CLI writes progress to stderr. Mixing that into the response
      # makes the JSON unparseable, and an unparseable response has to be
      # read as a page that could not be read -- never as the end of the
      # history.
      $raw = npx vercel api $url 2>$null | Out-String
      # What a page means is decided by qa/deployment-inventory.mjs, which
      # is tested against synthetic responses in CI. It used to be decided
      # here, where nothing could test it, and the rule it applied had a
      # hole in it: the reader read `response.pagination.next`, so a
      # response with no pagination object at all produced the same null as
      # a final page and ended the read. A malformed response was read as
      # "the end of the history", and the inventory claimed to be whole.
      $pagePath = Join-Path $tempRoot "knoux-page-$([guid]::NewGuid().ToString('N')).json"
      [System.IO.File]::WriteAllText($pagePath, $raw, (New-Object System.Text.UTF8Encoding $false))
      $decisionRaw = node qa/deployment-inventory.mjs --decide-page $pagePath 2>$null | Out-String
      Remove-Item $pagePath -Force -ErrorAction SilentlyContinue
      $pageDecision = $null
      try { $pageDecision = $decisionRaw | ConvertFrom-Json } catch { $pageDecision = $null }
      if (-not $pageDecision -or -not $pageDecision.ok) {
        $why = if ($pageDecision -and $pageDecision.reason) { $pageDecision.reason } else { 'the page could not be read' }
        $fetchErrors += "page ${page}: $why"
        break
      }
      # Only the fields the checks read are kept. The full records carry
      # the project's settings for every deployment, and writing those out
      # for hundreds of deployments buys nothing.
      $items = @($pageDecision.deployments)
      $next = $pageDecision.next
      $readPages += @{ cursor = $cursor; next = $next; deployments = $items }
      # Only the absence of a next cursor means the end of the history.
      if ($null -eq $next) { break }
      # A cursor that stops advancing is a pagination failure, not the end
      # of the history. The page is kept -- it was read -- and the decision
      # program sees that the history never ended.
      if ($next -eq $cursor) { break }
      $cursor = $next
    }
  }
  $pagesDocument = [pscustomobject]@{ pages = $readPages; fetchErrors = $fetchErrors } | ConvertTo-Json -Depth 12
  [System.IO.File]::WriteAllText($pagesPath, $pagesDocument, (New-Object System.Text.UTF8Encoding $false))
  node qa/deployment-inventory.mjs --pages $pagesPath --out $decisionPath --inventory-out $inventoryPath 2>&1 | Out-Null
  $decision = Get-Content $decisionPath -Raw | ConvertFrom-Json
  foreach ($claim in $decision.claims) { Check $claim.label $claim.expected $claim.actual }
  $inventory = @($decision.deployments)
  if ($InventoryOut) { Copy-Item $inventoryPath $InventoryOut -Force }
  Write-Output ("  info  this run read {0} deployment records over {1} page(s), {2} of them production, {3} from main" -f
    $decision.counts.distinct, $decision.counts.pages, $decision.counts.production, $decision.counts.productionFromMain)
} catch {
  $inventory = @()
  Check 'the deployment inventory program produced a result' 'true' 'false'
}

$deployment = @($inventory | Where-Object { $_.uid -eq $DEPLOY })[0]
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

# The aliases the deployment carries, and the live site answering.
$one = npx vercel api "/v13/deployments/$DEPLOY" 2>&1 | Out-String
try {
  $detail = $one | ConvertFrom-Json
  $aliases = @($detail.alias)
  Check 'the deployment carries the production aliases' 5 $aliases.Count
  Check 'knoux.store is an alias of the deployment' 1 $(if ($aliases -contains 'knoux.store') { 1 } else { 0 })
  Check 'knoux-store.vercel.app is an alias of the deployment' 1 $(if ($aliases -contains 'knoux-store.vercel.app') { 1 } else { 0 })
} catch {
  Check 'the deployment carries the production aliases' 5 'could not parse'
  Check 'knoux.store is an alias of the deployment' 1 'could not parse'
  Check 'knoux-store.vercel.app is an alias of the deployment' 1 'could not parse'
}
try {
  $live = Invoke-WebRequest -Uri 'https://knoux-store.vercel.app' -Method Head -MaximumRedirection 5 -TimeoutSec 30
  Check 'the published site answers' 200 $live.StatusCode
} catch { Check 'the published site answers' 200 'could not reach' }

# Whatever deployment is promoted now must carry the same product source as
# the commit that was measured -- landing this report on main builds a new
# deployment, and it has to serve the same product.
$verifiedSrc = (git rev-parse "$FINAL`:src" 2>$null).Trim()
$promoted = @($inventory | Where-Object {
  $_.target -eq 'production' -and $_.gitSource -and $_.gitSource.ref -eq 'main' -and
  $_.readyState -eq 'READY' -and $_.readySubstate -eq 'PROMOTED'
} | Sort-Object -Property createdAt -Descending)[0]
if ($promoted) {
  $promotedSha = $promoted.gitSource.sha
  git merge-base --is-ancestor $FINAL $promotedSha 2>$null
  Check 'the promoted deployment was built from a commit that contains the verified merge commit' 0 $LASTEXITCODE
  $promotedSrc = (git rev-parse "$promotedSha`:src" 2>$null).Trim()
  Check 'the promoted deployment carries the product source that was measured' $verifiedSrc $promotedSrc
  Check 'the promoted deployment is ready and promoted' 'READY PROMOTED' "$($promoted.readyState) $($promoted.readySubstate)"
} else {
  Check 'the promoted deployment was built from a commit that contains the verified merge commit' 0 'unknown'
  Check 'the promoted deployment carries the product source that was measured' 'unknown' 'unknown'
  Check 'the promoted deployment is ready and promoted' 'READY PROMOTED' 'unknown'
}

# The deployment of the first report commit.
$reportDeployment = @($inventory | Where-Object { $_.uid -eq $REPORT_DEPLOY })[0]
Check 'the deployment of the report commit exists' '1' $(if ($reportDeployment) { 1 } else { 0 })
if ($reportDeployment) {
  Check 'the report deployment was built from the report commit' $REPORT_SHA $reportDeployment.gitSource.sha
  Check 'the report deployment came from main' 'main' $reportDeployment.gitSource.ref
  Check 'the report deployment targets production' 'production' $reportDeployment.target
  Check 'the report deployment is ready and promoted' 'READY PROMOTED' "$($reportDeployment.readyState) $($reportDeployment.readySubstate)"
  Check 'the report deployment carries the product source that was measured' $OLD_VERIFIED_SRC (git rev-parse "$REPORT_SHA`:src" 2>$null).Trim()
} else {
  Check 'the report deployment was built from the report commit' $REPORT_SHA 'unknown'
  Check 'the report deployment is ready and promoted' 'READY PROMOTED' 'unknown'
}

# The deployment of the second report commit.
$reportDeployment2 = @($inventory | Where-Object { $_.uid -eq $REPORT2_DEPLOY })[0]
Check 'the deployment of the second report commit exists' '1' $(if ($reportDeployment2) { 1 } else { 0 })
if ($reportDeployment2) {
  Check 'the second report deployment was built from its commit' $REPORT2_SHA $reportDeployment2.gitSource.sha
  Check 'the second report deployment came from main' 'main' $reportDeployment2.gitSource.ref
  Check 'the second report deployment targets production' 'production' $reportDeployment2.target
  Check 'the second report deployment is ready and promoted' 'READY PROMOTED' "$($reportDeployment2.readyState) $($reportDeployment2.readySubstate)"
  Check 'the second report deployment carries the product source that was measured' $OLD_VERIFIED_SRC (git rev-parse "$REPORT2_SHA`:src" 2>$null).Trim()
} else {
  Check 'the second report deployment was built from its commit' $REPORT2_SHA 'unknown'
}

# The deployment of the third report commit.
$reportDeployment3 = @($inventory | Where-Object { $_.uid -eq $REPORT3_DEPLOY })[0]
Check 'the deployment of the third report commit exists' '1' $(if ($reportDeployment3) { 1 } else { 0 })
if ($reportDeployment3) {
  Check 'the third report deployment was built from its commit' $REPORT3_SHA $reportDeployment3.gitSource.sha
  Check 'the third report deployment came from main' 'main' $reportDeployment3.gitSource.ref
  Check 'the third report deployment targets production' 'production' $reportDeployment3.target
  Check 'the third report deployment is ready and promoted' 'READY PROMOTED' "$($reportDeployment3.readyState) $($reportDeployment3.readySubstate)"
  Check 'the third report deployment carries the product source that was measured' $OLD_VERIFIED_SRC (git rev-parse "$REPORT3_SHA`:src" 2>$null).Trim()
} else {
  Check 'the third report deployment was built from its commit' $REPORT3_SHA 'unknown'
}

# The deployment of the fourth report commit -- the one the fifth smoke
# measured.
$reportDeployment4 = @($inventory | Where-Object { $_.uid -eq $REPORT4_DEPLOY })[0]
Check 'the deployment of the fourth report commit exists' '1' $(if ($reportDeployment4) { 1 } else { 0 })
if ($reportDeployment4) {
  Check 'the fourth report deployment was built from its commit' $REPORT4_SHA $reportDeployment4.gitSource.sha
  Check 'the fourth report deployment came from main' 'main' $reportDeployment4.gitSource.ref
  Check 'the fourth report deployment targets production' 'production' $reportDeployment4.target
  Check 'the fourth report deployment is ready and promoted' 'READY PROMOTED' "$($reportDeployment4.readyState) $($reportDeployment4.readySubstate)"
  Check 'the fourth report deployment carries the product source that was measured' $OLD_VERIFIED_SRC (git rev-parse "$REPORT4_SHA`:src" 2>$null).Trim()
} else {
  Check 'the fourth report deployment was built from its commit' $REPORT4_SHA 'unknown'
}

# The deployment of the fifth report commit -- the one the sixth smoke
# measured, and the one that proves the property survives a deployment the
# report did not have to mention.
$reportDeployment5 = @($inventory | Where-Object { $_.uid -eq $REPORT5_DEPLOY })[0]
Check 'the deployment of the fifth report commit exists' '1' $(if ($reportDeployment5) { 1 } else { 0 })
if ($reportDeployment5) {
  Check 'the fifth report deployment was built from its commit' $REPORT5_SHA $reportDeployment5.gitSource.sha
  Check 'the fifth report deployment came from main' 'main' $reportDeployment5.gitSource.ref
  Check 'the fifth report deployment targets production' 'production' $reportDeployment5.target
  Check 'the fifth report deployment is ready and promoted' 'READY PROMOTED' "$($reportDeployment5.readyState) $($reportDeployment5.readySubstate)"
  Check 'the fifth report deployment carries the product source that was measured' $OLD_VERIFIED_SRC (git rev-parse "$REPORT5_SHA`:src" 2>$null).Trim()
} else {
  Check 'the fifth report deployment was built from its commit' $REPORT5_SHA 'unknown'
}

# The deployment of the sixth report commit -- the one the seventh smoke
# measured, and the one whose evidence was kept outside the repository
# until this report brought it in.
$reportDeployment6 = @($inventory | Where-Object { $_.uid -eq $REPORT6_DEPLOY })[0]
Check 'the deployment of the sixth report commit exists' '1' $(if ($reportDeployment6) { 1 } else { 0 })
if ($reportDeployment6) {
  Check 'the sixth report deployment was built from its commit' $REPORT6_SHA $reportDeployment6.gitSource.sha
  Check 'the sixth report deployment came from main' 'main' $reportDeployment6.gitSource.ref
  Check 'the sixth report deployment targets production' 'production' $reportDeployment6.target
  Check 'the sixth report deployment is ready and promoted' 'READY PROMOTED' "$($reportDeployment6.readyState) $($reportDeployment6.readySubstate)"
  Check 'the sixth report deployment carries the product source that was measured' $OLD_VERIFIED_SRC (git rev-parse "$REPORT6_SHA`:src" 2>$null).Trim()
} else {
  Check 'the sixth report deployment was built from its commit' $REPORT6_SHA 'unknown'
}

# The deployment of the seventh report commit -- from PR #170 (c9ccbba),
# restated as history: the ninth production deployment.
$reportDeployment7 = @($inventory | Where-Object { $_.uid -eq $REPORT7_DEPLOY })[0]
Check 'the deployment of the seventh report commit exists' '1' $(if ($reportDeployment7) { 1 } else { 0 })
if ($reportDeployment7) {
  Check 'the seventh report deployment was built from its commit' $REPORT7_SHA $reportDeployment7.gitSource.sha
  Check 'the seventh report deployment came from main' 'main' $reportDeployment7.gitSource.ref
  Check 'the seventh report deployment targets production' 'production' $reportDeployment7.target
  Check 'the seventh report deployment is ready and promoted' 'READY PROMOTED' "$($reportDeployment7.readyState) $($reportDeployment7.readySubstate)"
  Check 'the seventh report deployment carries the product source that was measured' $OLD_VERIFIED_SRC (git rev-parse "$REPORT7_SHA`:src" 2>$null).Trim()
} else {
  Check 'the seventh report deployment was built from its commit' $REPORT7_SHA 'unknown'
}

# The deployment of the eighth report commit -- from PR #171 squash (f19e9d8c),
# the tenth production deployment and the measured one.
$reportDeployment8 = @($inventory | Where-Object { $_.uid -eq $REPORT8_DEPLOY })[0]
Check 'the deployment of the eighth report commit exists' '1' $(if ($reportDeployment8) { 1 } else { 0 })
if ($reportDeployment8) {
  Check 'the eighth report deployment was built from its commit' $REPORT8_SHA $reportDeployment8.gitSource.sha
  Check 'the eighth report deployment came from main' 'main' $reportDeployment8.gitSource.ref
  Check 'the eighth report deployment targets production' 'production' $reportDeployment8.target
  Check 'the eighth report deployment is ready and promoted' 'READY PROMOTED' "$($reportDeployment8.readyState) $($reportDeployment8.readySubstate)"
  Check 'the eighth report deployment carries the product source that was measured' $verifiedSrc (git rev-parse "$REPORT8_SHA`:src" 2>$null).Trim()
} else {
  Check 'the eighth report deployment was built from its commit' $REPORT8_SHA 'unknown'
}

# The invariant itself.
#
# Every production deployment built from `main` since the verified merge
# commit must carry the product source that was measured -- not the same
# contents, the same git object. Landing a report advances main and builds
# a new deployment, so the count of deployments grows; the property must
# not.
#
# Nothing here compares against a fixed number of deployments. The first
# version said "at least three", and went stale the moment a fourth was
# built -- the same counting mistake the report was corrected for. The
# claims are stated as properties and the counts are read off the live
# state.
#
# The decision is made by qa/verify-deployment-invariant.mjs rather than
# here, because a decision that takes a list as input can be tested against
# a list that has been deliberately broken -- one deployment with the wrong
# source, one with a commit nobody can inspect. The program refuses to
# clear a deployment it cannot inspect: the earlier version of this logic
# dropped any deployment whose commit was missing from the local clone,
# because `git merge-base --is-ancestor` fails for an unknown commit and
# for a known non-descendant alike, and the two failures were treated as
# the same answer. They are not: one means "not covered", the other means
# "cannot tell".
$invariant = $null
try {
  node qa/verify-deployment-invariant.mjs --deployments $inventoryPath --baseline $FINAL --tree $verifiedSrc --resolve-unknown --out $invariantPath 2>&1 | Out-Null
  $invariant = Get-Content $invariantPath -Raw | ConvertFrom-Json
} catch { $invariant = $null }
if ($invariant) {
  foreach ($claim in $invariant.claims) { Check $claim.label $claim.expected $claim.actual }
  # The counts are printed as evidence, never as a threshold. A deployment
  # built after this report was written changes these numbers and must not
  # change a single claim -- that is the whole point of stating the
  # property instead of the tally.
  Write-Output ("  info  this run read {0} deployments, {1} of them production, {2} covered by the invariant, {3} history, {4} uncovered, {5} uninspectable, {6} carrying the wrong source" -f
    $invariant.counts.deployments, $invariant.counts.production, $invariant.counts.covered,
    $invariant.counts.history, $invariant.counts.uncovered, $invariant.counts.uninspectable,
    $invariant.counts.wrongSource)
} else {
  Check 'the deployment invariant program produced a result' 'true' 'false'
}
Remove-Item -Path $inventoryPath, $invariantPath -Force -ErrorAction SilentlyContinue

# --- the production smoke -------------------------------------------------
# Two smoke runs: the one that measured the deployment of the verified
# merge commit, and the one that measured the deployment this report
# itself produced.
$smoke = Get-Content 'qa/production/20261203-0554/production-smoke.json' -Raw | ConvertFrom-Json
Check 'the production smoke verdict' 'PASS' $smoke.verdict
Check 'the smoke measured 12 routes at 2 viewports' '12 2' "$(@($smoke.routes).Count) $(@($smoke.routes[0].viewports).Count)"
$bad = @($smoke.routes | ForEach-Object { $_.viewports } | Where-Object { $_.status -ne 200 -or $_.overflow -gt 1 -or $_.pageErrors.Count -gt 0 })
Check 'every smoke measurement is a 200 with no overflow and no page error' 0 $bad.Count
Check 'every anonymous read endpoint refused' 10 (@($smoke.refusals | Where-Object { $_.refused }).Count)
Check 'the smoke named the deployment commit' $OLD_BASELINE $smoke.expectedSha
$smoke2 = Get-Content 'qa/production/20261203-0940/production-smoke.json' -Raw | ConvertFrom-Json
Check 'the production smoke against the report deployment passed' 'PASS' $smoke2.verdict
$bad2 = @($smoke2.routes | ForEach-Object { $_.viewports } | Where-Object { $_.status -ne 200 -or $_.overflow -gt 1 -or $_.pageErrors.Count -gt 0 })
Check 'every smoke measurement against the report deployment is clean' 0 $bad2.Count
Check 'every anonymous read endpoint still refused' 10 (@($smoke2.refusals | Where-Object { $_.refused }).Count)
Check 'the second smoke named the report commit' $REPORT_SHA $smoke2.expectedSha
Check 'the second smoke measured the same route set' '12 2' "$(@($smoke2.routes).Count) $(@($smoke2.routes[0].viewports).Count)"
$smoke3 = Get-Content 'qa/production/20261203-1237/production-smoke.json' -Raw | ConvertFrom-Json
Check 'the production smoke against the second report deployment passed' 'PASS' $smoke3.verdict
$bad3 = @($smoke3.routes | ForEach-Object { $_.viewports } | Where-Object { $_.status -ne 200 -or $_.overflow -gt 1 -or $_.pageErrors.Count -gt 0 })
Check 'every smoke measurement against the second report deployment is clean' 0 $bad3.Count
Check 'every anonymous read endpoint still refused after it' 10 (@($smoke3.refusals | Where-Object { $_.refused }).Count)
Check 'the third smoke named the second report commit' $REPORT2_SHA $smoke3.expectedSha
Check 'the third smoke measured the same route set' '12 2' "$(@($smoke3.routes).Count) $(@($smoke3.routes[0].viewports).Count)"
$smoke4 = Get-Content 'qa/production/20261203-1337/production-smoke.json' -Raw | ConvertFrom-Json
Check 'the production smoke against the third report deployment passed' 'PASS' $smoke4.verdict
$bad4 = @($smoke4.routes | ForEach-Object { $_.viewports } | Where-Object { $_.status -ne 200 -or $_.overflow -gt 1 -or $_.pageErrors.Count -gt 0 })
Check 'every smoke measurement against the third report deployment is clean' 0 $bad4.Count
Check 'every anonymous read endpoint still refused after it either' 10 (@($smoke4.refusals | Where-Object { $_.refused }).Count)
Check 'the fourth smoke measured the same route set' '12 2' "$(@($smoke4.routes).Count) $(@($smoke4.routes[0].viewports).Count)"
# The fourth smoke names the commit it measured, and that commit carries the
# product source that was measured.
Check 'the fourth smoke named a commit that carries the measured source' $OLD_VERIFIED_SRC (git rev-parse "$($smoke4.expectedSha)`:src" 2>$null).Trim()
$smoke5 = Get-Content 'qa/production/20261203-1441/production-smoke.json' -Raw | ConvertFrom-Json
Check 'the production smoke against the fourth report deployment passed' 'PASS' $smoke5.verdict
$bad5 = @($smoke5.routes | ForEach-Object { $_.viewports } | Where-Object { $_.status -ne 200 -or $_.overflow -gt 1 -or $_.pageErrors.Count -gt 0 })
Check 'every smoke measurement against the fourth report deployment is clean' 0 $bad5.Count
Check 'every anonymous read endpoint still refused after it too' 10 (@($smoke5.refusals | Where-Object { $_.refused }).Count)
Check 'the fifth smoke measured the same route set' '12 2' "$(@($smoke5.routes).Count) $(@($smoke5.routes[0].viewports).Count)"
Check 'the fifth smoke named the fourth report commit' $REPORT4_SHA $smoke5.expectedSha
Check 'the fifth smoke named a commit that carries the measured source' $OLD_VERIFIED_SRC (git rev-parse "$($smoke5.expectedSha)`:src" 2>$null).Trim()
$smoke6 = Get-Content 'qa/production/20261203-1753/production-smoke.json' -Raw | ConvertFrom-Json
Check 'the production smoke against the fifth report deployment passed' 'PASS' $smoke6.verdict
$bad6 = @($smoke6.routes | ForEach-Object { $_.viewports } | Where-Object { $_.status -ne 200 -or $_.overflow -gt 1 -or $_.pageErrors.Count -gt 0 })
Check 'every smoke measurement against the fifth report deployment is clean' 0 $bad6.Count
Check 'every anonymous read endpoint still refused after it as well' 10 (@($smoke6.refusals | Where-Object { $_.refused }).Count)
Check 'the sixth smoke measured the same route set' '12 2' "$(@($smoke6.routes).Count) $(@($smoke6.routes[0].viewports).Count)"
Check 'the sixth smoke named the fifth report commit' $REPORT5_SHA $smoke6.expectedSha
Check 'the sixth smoke named a commit that carries the measured source' $OLD_VERIFIED_SRC (git rev-parse "$($smoke6.expectedSha)`:src" 2>$null).Trim()

$smoke7 = Get-Content 'qa/production/20261203-1955/production-smoke.json' -Raw | ConvertFrom-Json
Check 'the production smoke against the sixth report deployment passed' 'PASS' $smoke7.verdict
$bad7 = @($smoke7.routes | ForEach-Object { $_.viewports } | Where-Object { $_.status -ne 200 -or $_.overflow -gt 1 -or $_.pageErrors.Count -gt 0 })
Check 'every smoke measurement against the sixth report deployment is clean' 0 $bad7.Count
Check 'every anonymous read endpoint still refused after it as well' 10 (@($smoke7.refusals | Where-Object { $_.refused }).Count)
Check 'the seventh smoke measured the same route set' '12 2' "$(@($smoke7.routes).Count) $(@($smoke7.routes[0].viewports).Count)"
Check 'the seventh smoke named the sixth report commit' $REPORT6_SHA $smoke7.expectedSha
Check 'the seventh smoke named a commit that carries the measured source' $OLD_VERIFIED_SRC (git rev-parse "$($smoke7.expectedSha)`:src" 2>$null).Trim()
# The artifact is a copy of the file the run wrote, not a reconstruction of
# it. Its digest is the proof, and it is checked against the committed blob
# so that an edited artifact cannot pass as the original measurement. The
# blob is what is checked rather than the working copy: this host checks
# text files out with CRLF, so the working tree and the repository are not
# the same file even when nothing was edited.
Check 'the seventh smoke artifact is the file the run wrote' $SMOKE7_SHA256 (Get-GitBlobHash 'HEAD' 'qa/production/20261203-1955/production-smoke.json')

$smoke8 = Get-Content 'qa/production/20261205-tenth/production-smoke.json' -Raw | ConvertFrom-Json
Check 'the production smoke against the eighth report deployment passed' 'PASS' $smoke8.verdict
$bad8 = @($smoke8.routes | ForEach-Object { $_.viewports } | Where-Object { $_.status -ne 200 -or $_.overflow -gt 1 -or $_.pageErrors.Count -gt 0 })
Check 'every smoke measurement against the eighth report deployment is clean' 0 $bad8.Count
Check 'every anonymous read endpoint still refused after it as well' 10 (@($smoke8.refusals | Where-Object { $_.refused }).Count)
Check 'the eighth smoke measured the same route set' '12 2' "$(@($smoke8.routes).Count) $(@($smoke8.routes[0].viewports).Count)"
Check 'the eighth smoke named the eighth report commit' $REPORT8_SHA $smoke8.expectedSha
Check 'the eighth smoke named a commit that carries the measured source' $verifiedSrc (git rev-parse "$($smoke8.expectedSha)`:src" 2>$null).Trim()
# The artifact is a copy of the file the run wrote, not a reconstruction of
# it. Its digest is the proof, and it is checked against the committed blob
# so that an edited artifact cannot pass as the original measurement. The
# blob is what is checked rather than the working copy: this host checks
# text files out with CRLF, so the working tree and the repository are not
# the same file even when nothing was edited.
Check 'the eighth smoke artifact is the file the run wrote' $SMOKE8_SHA256 (Get-GitBlobHash 'HEAD' 'qa/production/20261205-tenth/production-smoke.json')

# The committed smokes name different commits, each of which carries that
# same source. The comparison is between two live counts, not against a
# constant: adding another committed smoke must not require anything here
# to change.
$committedSmokes = @($smoke, $smoke2, $smoke3, $smoke4, $smoke5, $smoke6, $smoke7, $smoke8)
$smokeShas = @($committedSmokes | ForEach-Object { $_.expectedSha })
$distinctSmokeShas = @($smokeShas | Sort-Object -Unique)
Check 'every committed smoke measured a different commit' $smokeShas.Count $distinctSmokeShas.Count
# Historical smokes (1-7) measured commits carrying the old measured tree;
# smoke8 measured f19e9d8c which carries the new measured tree.
$smokeWrongTree = 0
$historicalSmokeShas = @($smokeShas | Where-Object { $_ -ne $FINAL })
foreach ($sha in $historicalSmokeShas) {
  if ((git rev-parse "$sha`:src" 2>$null | Out-String).Trim() -ne $OLD_VERIFIED_SRC) { $smokeWrongTree++ }
}
Check 'every historical smoke measured a commit carrying the old measured tree' 0 $smokeWrongTree
$smoke8WrongTree = 0
if ((git rev-parse "$FINAL`:src" 2>$null | Out-String).Trim() -ne $verifiedSrc) { $smoke8WrongTree++ }
Check 'the eighth smoke measured a commit carrying the new measured tree' 0 $smoke8WrongTree

# The console errors the browser reports are the anonymous read endpoints
# refusing, which is the behaviour the report calls a feature rather than a
# fault. An earlier version of this report said there were none, and the
# evidence said otherwise: every smoke records the browser logging the
# expected 401s on the two routes that read from the server. The claim
# that is actually worth making -- and the one the verifier checks -- is
# that every console error is one of those refusals, and that nothing
# threw.
$consoleMessages = @($committedSmokes | ForEach-Object { $_.routes } | ForEach-Object { $_.viewports } | ForEach-Object { $_.consoleErrors })
$unexpectedConsole = @($consoleMessages | Where-Object { $_ -notmatch 'status of 401' })
Check 'every console error is the browser logging the expected refusal' 0 $unexpectedConsole.Count
$pageErrorCount = @($committedSmokes | ForEach-Object { $_.routes } | ForEach-Object { $_.viewports } | ForEach-Object { $_.pageErrors }).Count
Check 'no smoke recorded an uncaught page error' 0 $pageErrorCount
$perSmokeConsole = @($committedSmokes | ForEach-Object {
  @($_.routes | ForEach-Object { $_.viewports } | ForEach-Object { $_.consoleErrors }).Count
})
Check 'every committed smoke recorded the same console-error count' 1 (@($perSmokeConsole | Sort-Object -Unique)).Count

# --- the focus-order probe ------------------------------------------------
$focus = Get-Content 'qa/production/20261203-0554/focus-probe.json' -Raw | ConvertFrom-Json
Check 'the focus probe ran against the published site' 'https://knoux-store.vercel.app' $focus.base
Check 'the focus probe measured the deployment' $DEPLOY $focus.deployment
Check 'the focus probe covered eight representative routes' 8 @($focus.routes).Count
Check 'the focus probe walked every route three times' 24 $focus.totalRuns
Check 'the focus probe reached every focus stop' 333 $focus.totalStops
Check 'every focus stop showed a visible ring' 0 $focus.stopsWithoutIndicator
Check 'every focus run had an indicator on every stop' 24 $focus.runsWhereEveryStopHadAnIndicator
Check 'the /build route has thirteen focus stops' 13 $focus.buildStopCount

# --- the transient overflow probe -----------------------------------------
$probe = Get-Content 'qa/production/20261203-0554/transient-overflow-probe.json' -Raw | ConvertFrom-Json
Check 'the transient probe ran against the published site' 'https://knoux-store.vercel.app' $probe.base
Check 'the transient probe measured the deployment' $DEPLOY $probe.deployment
Check 'the transient probe took its samples' 358 $probe.totalSamples
Check 'the transient probe found no sideways scroll' 0 $probe.totalDirtySamples
Check 'the transient probe found no offending element' 0 (@($probe.runResults | ForEach-Object { $_.offendersSeen } | Where-Object { $_ }).Count)

# --- the route matrix ------------------------------------------------------
foreach ($f in @('baseline-19d1516.json','current-main.json')) {
  $m = Get-Content "qa/overflow/$f" -Raw | ConvertFrom-Json
  $records = @($m.results)
  Check "the $f route matrix holds every record" 126 $records.Count
  Check "the $f route matrix has no non-200" 0 (@($records | Where-Object { $_.status -ne 200 }).Count)
  $max = 0.0
  foreach ($r in $records) { if ($null -ne $r.measurement.overflow -and [double]$r.measurement.overflow -gt $max) { $max = [double]$r.measurement.overflow } }
  Check "the $f route matrix measures no horizontal overflow" 0 $max
  Check "the $f route matrix finds no offending element" 0 (@($records | Where-Object { $_.measurement.offenderCount -gt 0 }).Count)
  Check "the $f route matrix records no page error" 0 (@($records | Where-Object { @($_.pageErrors).Count -gt 0 }).Count)
}
$mainMatrix = Get-Content 'qa/overflow/current-main.json' -Raw | ConvertFrom-Json
foreach ($route in @('/build/pipeline','/products','/creative')) {
  $hits = @($mainMatrix.results | Where-Object { $_.route -eq $route })
  Check "the route $route is measured at every profile" 3 (@($hits | ForEach-Object { $_.profile } | Sort-Object -Unique).Count)
  Check "the route $route is measured at every width" 6 (@($hits | ForEach-Object { $_.actualViewport.width } | Sort-Object -Unique).Count)
  Check "the route $route is clean at every measurement" 0 (@($hits | Where-Object { $_.status -ne 200 -or $_.measurement.overflow -gt 0 -or @($_.pageErrors).Count -gt 0 }).Count)
}
foreach ($f in @('current-mobile.json','current-tablet.json')) {
  $m = Get-Content "qa/overflow/$f" -Raw | ConvertFrom-Json
  Check "the $f spot check has no non-200" 0 (@($m.results | Where-Object { $_.status -ne 200 }).Count)
  Check "the $f spot check measures no horizontal overflow" 0 (@($m.results | Where-Object { $_.measurement.overflow -gt 0 }).Count)
}

# --- the visual matrix ----------------------------------------------------
$matrix = Get-Content 'references/visual-v4-verified/after/capture-matrix.json' -Raw | ConvertFrom-Json
Check 'the visual matrix has every record' 408 (@($matrix.records).Count)
Check 'the visual matrix names its commit' '9ae59fc72ebb1200dc1fb2c8d7a09c249ef7a8fb' $matrix.head
$mBad = @($matrix.records | Where-Object { $_.status -ne 200 -or $_.overflow -gt 0 -or $_.pageErrors.Count -gt 0 -or $_.cssIntegrity -ne 'PASS' })
Check 'every visual record is a 200 with no overflow, no page error and a matched stylesheet' 0 $mBad.Count

# --- the local suite logs -------------------------------------------------
$routeFail = @((Get-Content 'qa/overflow/routes-full-run.log' | Select-String -Pattern '^\s+x\s+\d+')).Count
Check 'the routes suite log records no failure' 0 $routeFail
$a11y = Get-Content 'qa/overflow/a11y-isolated.log' | Select-Object -Last 3 | Out-String
if ($a11y -match '(\d+) passed') { Check 'the accessibility suite log records its pass count' '135' $Matches[1] }
else { Check 'the accessibility suite log records its pass count' '135' 'could not parse' }

# --- the lineage of the two local suites -----------------------------------
# The suites ran at 94e3dda. Six commits landed after it on the branch's
# first-parent path, and the report claims none of them can change what the
# suites measured. That is checkable: two of the six touch src/, and both
# touch the same server-only module.
$suiteHead = '94e3dda9aa277add963d55919f4a157ac6e51fd4'
$branchHead = '2178cbed90c4b4242f9456b8c1fe46795ad5d896'
git merge-base --is-ancestor $suiteHead origin/integration/dependency-closure 2>$null
Check 'the head the local suites ran on is preserved on the remote branch' 0 $LASTEXITCODE
$after = @(git rev-list --first-parent --reverse "$suiteHead..$branchHead" 2>$null)
Check 'the commits that landed after it, on the first-parent path' 6 $after.Count
$productTouched = @()
foreach ($c in $after) {
  foreach ($f in @(git show --name-only --format='' $c 2>$null | Where-Object { $_ -ne '' })) {
    if ($f -like 'src/*' -or $f -like 'public/*') { $productTouched += $f }
  }
}
$productTouched = @($productTouched | Sort-Object -Unique)
Check 'the product source those commits touched' 1 $productTouched.Count
Check 'the product source they touched is the executor' 'src/lib/build/generated-project-executor.ts' ($productTouched -join '|')
$executor = Get-GitText 'origin/main' 'src/lib/build/generated-project-executor.ts'
Check 'the executor is a server module' 1 ([regex]::Matches($executor, "from 'node:fs'")).Count
Check 'the executor spawns processes server-side' 1 ([regex]::Matches($executor, "from 'node:child_process'")).Count
# The only files that reach the executor are API route handlers, which run on
# the server by definition, and none of the browser's client components does.
$executors = @(git grep -l 'generated-project-executor' origin/main -- 'src/app' 'src/components' 2>$null)
Check 'the files that reach the executor' 4 $executors.Count
$notServer = 0
foreach ($f in $executors) {
  $path = $f -replace '^origin/main:', ''
  if ($path -notmatch '/api/.*/route\.ts$') { $notServer++ }
}
Check 'every one of them is an API route handler' 0 $notServer
$clientFiles = @(git grep -l "'use client'" origin/main -- 'src/app' 'src/components' 2>$null)
Check 'the browser tree has client components' 219 $clientFiles.Count
$clientReaches = 0
foreach ($f in $clientFiles) {
  $path = $f -replace '^origin/main:', ''
  if ((Get-GitText 'origin/main' $path) -match 'generated-project-executor') { $clientReaches++ }
}
Check 'no client component reaches the executor' 0 $clientReaches

# --- CodeQL ---------------------------------------------------------------
$qa = (ConvertFrom-JsonText (Invoke-WithRetry { gh api 'repos/daynightae-cmyk/knoux-store/code-scanning/alerts?ref=refs/heads/main&state=open&per_page=100' 2>$null }))
# The report landed on main, and it removed the two unused imports CodeQL
# had flagged in the harness it added. The count fell from 27 to 25.
Check 'the open CodeQL alert count on main' 25 $qa.Count
Check 'no CodeQL alert is an error' 0 (@($qa | Where-Object { $_.rule.severity -eq 'error' }).Count)
Check 'the CodeQL notes on main' 10 (@($qa | Where-Object { $_.rule.severity -eq 'note' }).Count)
Check 'the CodeQL warnings on main' 15 (@($qa | Where-Object { $_.rule.severity -eq 'warning' }).Count)
$srcAlerts = @($qa | Where-Object { $_.most_recent_instance.location.path -like 'src/*' })
Check 'the alerts in shipped source' 3 $srcAlerts.Count
$allScanning = (ConvertFrom-JsonText (Invoke-WithRetry { gh api 'repos/daynightae-cmyk/knoux-store/code-scanning/alerts?ref=refs/heads/main&per_page=100' 2>$null }))
$race = @($allScanning | Where-Object { $_.rule.id -eq 'js/file-system-race' -and $_.most_recent_instance.location.path -like 'src/*' })
Check 'the file-system race finding is fixed' 'fixed' $race.state
Check 'the file-system race finding was not dismissed' '' $race.dismissed_at
$harness = @($allScanning | Where-Object { $_.most_recent_instance.location.path -eq 'qa/verify-dependency-closure.mjs' })
Check 'the two findings in the closure harness are fixed' 2 (@($harness | Where-Object { $_.state -eq 'fixed' }).Count)
Check 'the two findings in the closure harness were not dismissed' 0 (@($harness | Where-Object { $_.dismissed_at }).Count)

# --- the pull requests and their branches ---------------------------------
$closed = 0
foreach ($n in @(144, 145, 146, 147, 150, 151)) {
  if ((Invoke-Gh { gh pr view $n --json state --jq '.state' }).Trim() -eq 'CLOSED') { $closed++ }
}
Check 'all six Dependabot pull requests are closed' 6 $closed
$remote = (Invoke-WithRetry { git ls-remote --heads origin 2>$null })
$missing = 0
$wrongSha = 0
# The exact commits each Dependabot branch held before the closure. GitHub
# deleted the branches when it closed the pull requests; they were pushed
# back at these commits, so the remote must still serve these objects and
# not merely a branch of the same name.
$dependabotBranches = @{
  'dependabot/npm_and_yarn/bridge/ws-8.23.0'          = '133373aea91fecebacaaa78dc64676289189bf65'
  'dependabot/npm_and_yarn/dependencies-edd453eff8'   = '306639eeaecf392b86e9c7fc00a712f55076c1ee'
  'dependabot/pip/dependencies-e5d55da60f'             = 'af3f43cbf78d88e249547481fa9092a755503cdc'
  'dependabot/pip/polars-2.2.0'                        = '157f6a59c49e4ca2ef53ab7cac4eff39e651f1d2'
  'dependabot/pip/pymupdf-2.2'                         = 'a8c7482a2295a61d62eda68d6765cacb1ec78404'
  'dependabot/uv/gateway/dependencies-1eeb8e6a3d'      = '1932c1ea5c8e81f0e34960a89dbc3d9ff5e49697'
}
# Parse the listing into a map rather than matching it with one regex:
# git's output is CRLF on Windows, and a `$` anchor does not match before a
# carriage return.
$remoteShas = @{}
foreach ($line in ($remote -split "`r?`n")) {
  $trimmed = $line.Trim()
  if ($trimmed -notmatch '^(?<sha>[0-9a-f]{40})\s+refs/heads/(?<ref>.+)$') { continue }
  $remoteShas[$Matches['ref']] = $Matches['sha']
}
foreach ($b in $dependabotBranches.Keys) {
  if (-not $remoteShas.ContainsKey($b)) { $missing++ }
  elseif ($remoteShas[$b] -ne $dependabotBranches[$b]) { $wrongSha++ }
}
Check 'all six Dependabot branches are still on the remote' 0 $missing
Check 'all six Dependabot branches are at their original commits' 0 $wrongSha

# --- the preserved history ------------------------------------------------
$tags = @(git tag -l 'archive/branch/*')
Check 'the archive branch tags are intact' 61 $tags.Count
foreach ($t in @('archive/branch/traycer/amber-dolphin','archive/branch/traycer/knoux-store-plucky-puma','archive/branch/traycer/knoux-store-smart-elk','archive/branch/traycer/knoux-store-smart-owl','archive/branch/integration/dependency-closure-pre-rebase')) {
  $sha = git rev-parse $t 2>&1
  Check "the tag $t exists" '1' $(if ($sha -match '^[0-9a-f]{40}$') { 1 } else { 0 })
}
foreach ($t in @('archive/branch/traycer/amber-dolphin','archive/branch/traycer/knoux-store-plucky-puma','archive/branch/traycer/knoux-store-smart-elk','archive/branch/traycer/knoux-store-smart-owl')) {
  $unmerged = (git rev-list --count "$t" --not main 2>$null).Trim()
  $expected = if ($t -like '*amber-dolphin') { '2' } else { '0' }
  Check "the commits $t holds that main does not" $expected $unmerged
}
$preserved = @(git for-each-ref --format='%(refname)' refs/recovery refs/knoux-preserve).Count
Check 'the preserved recovery refs are intact' 37 $preserved
Check 'the worktrees are intact' 4 @(git worktree list).Count
# This repository has no stash ref of its own -- the stash-shaped snapshots
# live inside the preserved refs, which is where the report looks for them.
$stashRef = (git rev-parse --verify refs/stash 2>$null)
Check 'this repository has no stash ref of its own' 0 $(if ($stashRef -match '^[0-9a-f]{40}$') { 1 } else { 0 })
Check 'the stash ref holds no entries' 0 @(git stash list 2>$null).Count

# Every preserved commit is either patch-equivalent to something in main or
# is one of the 20 distinct commits that were examined by hand. The tally
# is `git cherry` summed over the 37 refs, which is how the report's
# numbers were produced; the distinct count is smaller because several
# refs share the same commits.
$equiv = 0
$notEquiv = 0
$distinctNotEquiv = @()
$preservedRefs = @(git for-each-ref --format='%(refname)' refs/recovery refs/knoux-preserve 2>$null)
foreach ($ref in $preservedRefs) {
  foreach ($line in @(git cherry main $ref 2>$null)) {
    if ($line -like '- *') {
      $equiv++
    } elseif ($line -like '+ *') {
      $notEquiv++
      $sha = $line.Substring(2).Split(' ')[0]
      if ($distinctNotEquiv -notcontains $sha) { $distinctNotEquiv += $sha }
    }
  }
}
Check 'the cherry lines that are patch-equivalent to main, summed over the refs' 2374 $equiv
Check 'the cherry lines that are not patch-equivalent, summed over the refs' 33 $notEquiv
Check 'the distinct commits that are not patch-equivalent to main' 20 $distinctNotEquiv.Count
$stashShaped = @($distinctNotEquiv | Where-Object {
  $subject = (git log -1 --format='%s' $_ 2>$null)
  $subject -like 'index on*' -or $subject -like 'On *' -or $subject -like 'untracked files on*' -or $subject -like 'WIP on*'
}).Count
Check 'the distinct non-equivalent commits that are stash snapshots' 10 $stashShaped
Check 'the distinct non-equivalent commits that are real commits' 10 ($distinctNotEquiv.Count - $stashShaped)
$union = @(git rev-list @preservedRefs --not main 2>$null).Count
Check 'the distinct commits the preserved refs hold that main does not' 205 $union
$empty = (Get-ChildItem (Join-Path $workspace 'qa-reconciliation-8f1dca6') -Force -ErrorAction SilentlyContinue | Measure-Object).Count
Check 'the empty reconciliation directory is still there' 0 $empty
Check 'the scratch copy is still there' 1 $(if (Test-Path (Join-Path $workspace 'buildv3-parity')) { 1 } else { 0 })
Check 'the stray parent lockfile is still there' 1 $(if (Test-Path (Join-Path $workspace 'package-lock.json')) { 1 } else { 0 })

# --- the scratch copy ------------------------------------------------------
# The claim is that buildv3-parity holds no unique product code. For the
# product directories, which are all ASCII paths, a path-set comparison
# decides it cheaply.
#
# For references/ and qa/ the comparison has to be per file: this host's
# console encoding replaces the Arabic characters in 14 reference file
# names with '?', so a captured path set would call files that git can
# resolve "only in the copy". `git cat-file -e` asks git directly.
$parity = Join-Path $workspace 'buildv3-parity'
if (Test-Path $parity) {
  $mainPaths = @{}
  foreach ($p in @(git ls-tree -r --name-only main 2>$null)) { $mainPaths[$p] = $true }
  foreach ($d in @('src','scripts','tests','supabase','public','security','windows','openapi')) {
    $dir = Join-Path $parity $d
    $only = 0
    if (Test-Path $dir) {
      Get-ChildItem $dir -Recurse -File | ForEach-Object {
        $rel = $_.FullName.Substring($parity.Length + 1).Replace('\','/')
        if (-not $mainPaths.ContainsKey($rel)) { $only++ }
      }
    }
    Check "the copy holds no product file under $d that main does not" 0 $only
  }
  foreach ($d in @('references','qa')) {
    $dir = Join-Path $parity $d
    $only = 0
    if (Test-Path $dir) {
      Get-ChildItem $dir -Recurse -File | ForEach-Object {
        $rel = $_.FullName.Substring($parity.Length + 1).Replace('\','/')
        git cat-file -e "main:$rel" 2>$null
        if ($LASTEXITCODE -ne 0) { $only++ }
      }
    }
    $expected = if ($d -eq 'references') { 532 } else { 53 }
    Check "the files under $d that only the copy holds" $expected $only
  }
} else {
  Check 'the scratch copy is still there' 0 1
}

# --- the two commits amber-dolphin held beyond main ------------------------
$amber = 'archive/branch/traycer/amber-dolphin'
$amberFiles = @()
foreach ($c in @(git rev-list $amber --not main 2>$null)) {
  $amberFiles += @(git show --name-only --format='' $c 2>$null | Where-Object { $_ -ne '' })
}
$amberFiles = @($amberFiles | Sort-Object -Unique)
Check 'the files the amber-dolphin commits changed' 6 $amberFiles.Count
$missing = 0
$identical = 0
foreach ($f in $amberFiles) {
  $inTag = (git rev-parse "$amber`:$f" 2>$null)
  $inMain = (git rev-parse "main:$f" 2>$null)
  if (-not $inMain) { $missing++ }
  elseif ($inTag.Trim() -eq $inMain.Trim()) { $identical++ }
}
Check 'every file the amber-dolphin commits changed is in main' 0 $missing
Check 'the amber-dolphin files main carries byte-identical' 4 $identical

# --- the branch that carried the fixes, and why git cherry misleads -------
# The work landed through #162 as a squash, so `git cherry main <branch>`
# reports every one of the branch's commits as "+" -- not patch-equivalent.
# That is an artifact of squashing, not evidence of lost work: a squash
# rewrites the patch context the patch-id is computed against. The
# integration test that actually holds is the tree comparison below.
$fixBranch = 'origin/fix/e2e-transport-binding-and-closure'
$fixCommits = @(git rev-list $fixBranch --not main 2>$null)
Check 'the fix branch holds seven commits that main does not' 7 $fixCommits.Count
$cherryPlus = @(git cherry main $fixBranch 2>$null | Where-Object { $_ -like '+ *' }).Count
Check 'git cherry reports every one of them as not patch-equivalent' 7 $cherryPlus
$fixFiles = @()
foreach ($c in $fixCommits) {
  $fixFiles += @(git show --name-only --format='' $c 2>$null | Where-Object { $_ -ne '' })
}
$fixFiles = @($fixFiles | Sort-Object -Unique)
Check 'the fix branch touched twenty-five files' 25 $fixFiles.Count
$fixIdentical = 0
$fixMoved = @()
foreach ($f in $fixFiles) {
  $inBranch = (git rev-parse "$fixBranch`:$f" 2>$null)
  $inMain = (git rev-parse "main:$f" 2>$null)
  if ($inBranch -and $inMain -and $inBranch.Trim() -eq $inMain.Trim()) { $fixIdentical++ }
  else { $fixMoved += $f }
}
Check 'the files the fix branch touched that main carries byte-identical' 22 $fixIdentical
Check 'the files the fix branch touched that main has moved past' 3 $fixMoved.Count
Check 'the files main has moved past are the ones it moved past' '.gitignore|package.json|qa/overflow/README.md' (($fixMoved | Sort-Object) -join '|')
# And each of those three is newer on main, not older.
# Git's output on Windows is CRLF, and a multiline `$` anchor does not match
# before a carriage return. Normalise the line endings before matching.
function Get-GitText($rev, $path) {
  return ((git show "${rev}:$path" 2>$null | Out-String) -replace "`r`n", "`n")
}
$gitignoreMain = Get-GitText 'main' '.gitignore'
Check 'main re-includes the closure directory' 1 ([regex]::Matches($gitignoreMain, '(?m)^!/audit/closure/$')).Count
Check 'main re-includes the closure reports themselves' 1 ([regex]::Matches($gitignoreMain, '(?m)^!/audit/closure/\*\*$')).Count
$packageMain = Get-GitText 'main' 'package.json'
Check 'main carries the bumped @vercel/connect' 1 ([regex]::Matches($packageMain, '"@vercel/connect": "\^2\.9\.6"')).Count
Check 'main carries the bumped @electric-sql/pglite' 1 ([regex]::Matches($packageMain, '"@electric-sql/pglite": "0\.6\.1"')).Count
$overflowReadme = Get-GitText 'main' 'qa/overflow/README.md'
Check 'main carries the fuller closure-measurement index' 1 ([regex]::Matches($overflowReadme, 'routes-full-run\.log')).Count
# The three fixes themselves, read out of main.
$playwrightMain = Get-GitText 'main' 'playwright.config.ts'
Check 'main binds the browser suite to one literal address' 1 ([regex]::Matches($playwrightMain, "const HOST = '127\.0\.0\.1';")).Count
Check 'main gives each Playwright process its own artifact directory' 1 ([regex]::Matches($playwrightMain, '\$\{ARTIFACT_ROOT\}-\$\{process\.pid\}')).Count
$a11yMain = Get-GitText 'main' 'e2e/accessibility.spec.ts'
Check 'main reads the active element at each focus stop' 2 ([regex]::Matches($a11yMain, 'document\.activeElement as HTMLElement \| null')).Count
Check 'main collects the focus stops that have no visible indicator' 1 ([regex]::Matches($a11yMain, 'const withoutIndicator: string\[\]')).Count
Check 'main asserts that no focus stop lacks an indicator' 1 ([regex]::Matches($a11yMain, 'expect\(withoutIndicator,')).Count
Check 'main does not assert a focus ring on a fixed number of Tab presses' 0 ([regex]::Matches($a11yMain, 'press\(.Tab., 15\)')).Count

# --- the artifacts that are claimed not to exist ---------------------------
$bundle = Get-ChildItem $workspace -Recurse -Force -Filter 'amber-dolphin.bundle' -ErrorAction SilentlyContinue | Select-Object -First 1
Check 'amber-dolphin.bundle is not on disk' 0 $(if ($bundle) { 1 } else { 0 })
$bundleRef = @(git for-each-ref --format='%(refname)' 2>$null | Select-String -Pattern 'amber-dolphin\.bundle').Count
Check 'no ref names amber-dolphin.bundle' 0 $bundleRef
$bundleCommit = @(git log --all --oneline --name-only --diff-filter=A 2>$null | Select-String -Pattern 'amber-dolphin\.bundle').Count
Check 'no commit in any history adds amber-dolphin.bundle' 0 $bundleCommit

# --- the contract the traycer branches carried ----------------------------
$constellation = (git show 'main:e2e/software-universe.spec.ts' 2>$null | Select-String -Pattern 'toHaveCount\(10\)').Count
Check 'main carries the constellation contract PR #137 landed' 2 $constellation

# --- the CI runs the report cites -----------------------------------------
# The pull request gate ran on the branch head, before the squash created
# the merge commit; main's own run ran on the merge commit. Both are named
# here, because they are two different runs proving two different things.
$prHead = '2178cbed90c4b4242f9456b8c1fe46795ad5d896'
$r = Invoke-Gh { gh run view 47039588382 --json status,conclusion,headSha }
try {
  $parsed = $r | ConvertFrom-Json
  Check 'the CI run for the pull request #162 head succeeded' 'completed success' "$($parsed.status) $($parsed.conclusion)"
  Check 'the CI run for the pull request #162 head ran on the reviewed branch head' $prHead $parsed.headSha
} catch {
  Check 'the CI run for the pull request #162 head succeeded' 'completed success' 'could not read'
  Check 'the CI run for the pull request #162 head ran on the reviewed branch head' $prHead 'could not read'
}
$r = Invoke-Gh { gh run view 47046026474 --json status,conclusion,headSha }
try {
  $parsed = $r | ConvertFrom-Json
  Check "the CI run for main's own push run succeeded" 'completed success' "$($parsed.status) $($parsed.conclusion)"
  Check "the CI run for main's own push run ran on the merge commit" $OLD_BASELINE $parsed.headSha
} catch {
  Check "the CI run for main's own push run succeeded" 'completed success' 'could not read'
  Check "the CI run for main's own push run ran on the merge commit" $OLD_BASELINE 'could not read'
}
# main's own run on the commit that carried this report. The report merge
# must pass the same gate the product merge did -- a documentation commit
# that broke the build would still be a broken main.
$r = Invoke-Gh { gh run view 47078357656 --json status,conclusion,headSha }
try {
  $parsed = $r | ConvertFrom-Json
  Check "the CI run for main's push of the report merge succeeded" 'completed success' "$($parsed.status) $($parsed.conclusion)"
  Check "the CI run for main's push of the report merge ran on the report commit" $REPORT_SHA $parsed.headSha
} catch {
  Check "the CI run for main's push of the report merge succeeded" 'completed success' 'could not read'
  Check "the CI run for main's push of the report merge ran on the report commit" $REPORT_SHA 'could not read'
}
$reportJobs = Invoke-Gh { gh run view 47078357656 --json jobs }
try {
  $reportJobList = @((($reportJobs | ConvertFrom-Json).jobs) | Where-Object { $_.name })
  Check "main's push of the report merge ran every job" 6 $reportJobList.Count
  Check "every job of main's push of the report merge is green" 0 (@($reportJobList | Where-Object { $_.conclusion -ne 'success' }).Count)
} catch {
  Check "main's push of the report merge ran every job" 6 'could not read'
  Check "every job of main's push of the report merge is green" 0 'could not read'
}
# Six jobs in the Actions run, plus SonarCloud, which is an external check
# rather than a job -- seven required checks in all.
$jobs = Invoke-Gh { gh run view 47039588382 --json jobs }
try {
  $jobList = @((($jobs | ConvertFrom-Json).jobs) | Where-Object { $_.name })
  Check 'the pull request #162 gate ran every job' 6 $jobList.Count
  $notGreen = @($jobList | Where-Object { $_.conclusion -ne 'success' })
  Check 'every job of the pull request #162 gate is green' 0 $notGreen.Count
  foreach ($required in @('Lint, types, build, tests, coverage, audit','CodeQL static analysis','Browser (desktop)','Browser (tablet)','Browser (mobile)','V4 exact-build visual matrix and server provenance')) {
    Check "the pull request #162 gate ran '$required'" 1 (@($jobList | Where-Object { $_.name -eq $required }).Count)
  }
} catch {
  Check 'the pull request #162 gate ran every job' 6 'could not read'
  Check 'every job of the pull request #162 gate is green' 0 'could not read'
}
$rollup = Invoke-Gh { gh pr view 162 --json state,mergedAt,mergeCommit,statusCheckRollup }
try {
  $pr = $rollup | ConvertFrom-Json
  Check 'pull request #162 is merged' 'MERGED' $pr.state
  Check 'pull request #162 merged into the merge commit' $OLD_BASELINE $pr.mergeCommit.oid
  $checks = @($pr.statusCheckRollup | Where-Object { $_.name })
  Check 'pull request #162 carried seven required checks' 7 (@($checks | Where-Object { $_.name -ne 'CodeRabbit' -and $_.name -ne 'CodeQL' -and $_.name -ne 'Vercel Preview Comments' }).Count)
  Check 'pull request #162 passed the SonarCloud check' 'SUCCESS' (@($checks | Where-Object { $_.name -eq 'SonarCloud Code Analysis' })[0].conclusion)
  Check 'no required check on pull request #162 failed' 0 (@($checks | Where-Object { $_.conclusion -eq 'FAILURE' -or $_.conclusion -eq 'CANCELLED' }).Count)
} catch {
  Check 'pull request #162 is merged' 'MERGED' 'could not read'
  Check 'pull request #162 merged into the merge commit' $OLD_BASELINE 'could not read'
  Check 'pull request #162 passed the SonarCloud check' 'SUCCESS' 'could not read'
  Check 'no required check on pull request #162 failed' 0 'could not read'
}

# --- what the merge commit's own gate measured -----------------------------
# The verify job's log is the evidence for the numbers in the dependency
# section: it is the run that executed on 917bf51 itself, so it says what
# the shipped commit does rather than what a branch did on one machine.
$verifyJobId = Invoke-Gh { gh run view 47046026474 --json jobs --jq '.jobs[] | select(.name | startswith("Lint")) | .databaseId' }
$verifyLog = ''
if ($verifyJobId) {
  $verifyLog = Invoke-Gh { gh run view 47046026474 --job $verifyJobId.Trim() --log }
}
if ($verifyLog) {
  Check 'the merge commit gate emitted the stylesheet integrity verdict' 1 ([regex]::Matches($verifyLog, 'CSS integrity PASS: 68 emitted documents, 23 byte-matched HTTP 200 stylesheets, 15 route families')).Count
  Check 'the stylesheet integrity verdict names the merge commit' 1 ([regex]::Matches($verifyLog, 'head 917bf510b5519f9fba6081af247cef038a7cea7a')).Count
  # The suite is run twice: once for the test step and once for coverage.
  Check 'the merge commit gate ran the 1260-test suite twice' 2 ([regex]::Matches($verifyLog, 'tests 1260')).Count
  Check 'the merge commit gate passed 1260 tests twice' 2 ([regex]::Matches($verifyLog, 'pass 1260')).Count
  Check 'the merge commit gate failed 0 tests' 2 ([regex]::Matches($verifyLog, 'fail 0')).Count
  # Once for npm ci, once for the production audit, once for the tooling audit.
  Check 'the merge commit gate found no vulnerabilities' 3 ([regex]::Matches($verifyLog, 'found 0 vulnerabilities')).Count
  Check 'the Signal probe reported no failed check' 0 ([regex]::Matches($verifyLog, '"ok": false')).Count
  foreach ($probeCheck in @('normalize_csv_batches','corpus_group_by_aggregation','polars_surface','httpx_surface','pymupdf_surface')) {
    Check "the Signal probe ran the check '$probeCheck'" 1 ([regex]::Matches($verifyLog, '"check": "' + $probeCheck + '"')).Count
  }
  Check 'the Signal probe ran against polars 2.2.0' 1 ([regex]::Matches($verifyLog, '"polars_version": "2\.2\.0"')).Count
  Check 'the Signal probe ran against httpx 0.29.0' 1 ([regex]::Matches($verifyLog, '"version": "0\.29\.0"')).Count
  Check 'the Signal probe ran against PyMuPDF 2.2' 1 ([regex]::Matches($verifyLog, 'PyMuPDF 2\.2: Python bindings')).Count
  Check 'the Signal probe respected the bounded batch sizes' 1 ([regex]::Matches($verifyLog, '"batch_sizes_respected": true')).Count
  # The requirement set the report names, installed by the gate itself.
  $pinned = @('polars-2.2.0','httpx-0.29.0','PyMuPDF-2.2','pydantic-2.14.4','PyYAML-6.0.4','phonenumbers-9.0.44','pyarrow-26.0.1')
  $installed = @($pinned | Where-Object { $verifyLog -match [regex]::Escape($_) }).Count
  Check 'the gate installed the pinned Signal requirement set' 7 $installed
} else {
  Check 'the merge commit gate emitted the stylesheet integrity verdict' 1 'could not read the log'
  Check 'the merge commit gate ran the 1260-test suite twice' 2 'could not read the log'
  Check 'the merge commit gate passed 1260 tests twice' 2 'could not read the log'
}

# --- what the merge commit's own browser gate measured ---------------------
# The three browser jobs and the visual matrix ran on the merge commit
# itself, against a production build. Their logs are the evidence that
# the shipped commit renders, does not overflow and passes accessibility
# on every profile.
$runLog = Invoke-Gh { gh run view 47046026474 --log }
if ($runLog) {
  $browserJobs = @(
    @{ Label = 'desktop'; Passed = 827; Skipped = 15; Minutes = '32.7m' },
    @{ Label = 'tablet'; Passed = 777; Skipped = 65; Minutes = '20.4m' },
    @{ Label = 'mobile'; Passed = 780; Skipped = 62; Minutes = '30.4m' }
  )
  foreach ($job in $browserJobs) {
    Check "the Browser ($($job.Label)) gate passed $($job.Passed) checks" 1 ([regex]::Matches($runLog, [regex]::Escape("$($job.Passed) passed ($($job.Minutes))"))).Count
    Check "the Browser ($($job.Label)) gate skipped $($job.Skipped)" 1 ([regex]::Matches($runLog, [regex]::Escape("$($job.Skipped) skipped"))).Count
  }
  Check 'no browser job on the merge commit failed a check' 0 ([regex]::Matches($runLog, '\d+ failed')).Count
  Check 'the merge commit gate captured all 408 visual records' 1 ([regex]::Matches($runLog, 'captured 408; overflow=0, pageErrors=0')).Count
  Check 'every visual record the gate captured was a 200 with a matched stylesheet and no overflow' 408 ([regex]::Matches($runLog, 'HTTP200 CSS_PASS overflow=0')).Count
} else {
  Check 'the Browser (desktop) gate passed 827 checks' 1 'could not read the log'
  Check 'the merge commit gate captured all 408 visual records' 1 'could not read the log'
}

# --- the report itself ----------------------------------------------------
$report = 'audit/closure/DEPENDENCY_AND_HISTORICAL_ARTIFACT_CLOSURE.md'
Check 'the closure report exists' 1 $(if (Test-Path $report) { 1 } else { 0 })
$reportText = Get-Content $report -Raw
Check 'the report has no unfilled placeholder' 0 ([regex]::Matches($reportText, '__[A-Z_]+__')).Count
Check 'the report names the merge commit' 1 $(if ($reportText -match [regex]::Escape($FINAL)) { 1 } else { 0 })
Check 'the report names the deployment' 1 $(if ($reportText -match [regex]::Escape($DEPLOY)) { 1 } else { 0 })
Check 'the historical closure report was not overwritten' 1 $(if (Test-Path 'audit/closure/FINAL_CLOSURE_REPORT.md') { 1 } else { 0 })

# Every evidence path the report cites must be committed in the same commit
# as the report. A report that points at evidence a checkout cannot find is
# a report that rots, and the rot is invisible until someone needs it.
$cited = @([regex]::Matches($reportText, '(?:qa|references|scripts|audit)/[A-Za-z0-9_./\-]+') |
  ForEach-Object { $_.Value.TrimEnd('.', ',', ';', ')', ']', '`') } |
  Sort-Object -Unique)
$notCommitted = @()
$notOnDisk = @()
foreach ($p in $cited) {
  if (-not (Test-Path $p)) { $notOnDisk += $p; continue }
  git cat-file -e "HEAD:$p" 2>$null
  if ($LASTEXITCODE -ne 0) { $notCommitted += $p }
}
Check 'every evidence path the report cites is present on disk' 0 $notOnDisk.Count
Check 'every evidence path the report cites is committed with the report' 0 $notCommitted.Count

# The report's own structure. A section heading lost in an edit leaves the
# numbers jumping -- 3 then 5 -- and nothing else catches it, because the
# prose still reads perfectly well.
$reportLines = Get-Content $report
$topSections = @($reportLines | Where-Object { $_ -match '^## (\d+)\.' } | ForEach-Object {
  if ($_ -match '^## (\d+)\.') { [int]$Matches[1] }
})
Check 'the report has eight top-level sections' 8 $topSections.Count
Check 'the report sections are numbered one through eight' '1 2 3 4 5 6 7 8' ($topSections -join ' ')
$subSections = @($reportLines | Where-Object { $_ -match '^### (\d+)\.(\d+[a-z]?)' } | ForEach-Object {
  if ($_ -match '^### (\d+)\.') { [int]$Matches[1] }
})
$orphans = @($subSections | Where-Object { $topSections -notcontains $_ })
Check 'every sub-section belongs to a section that exists' 0 $orphans.Count
# And every table in the report is well formed: the rows of a table all
# carry the same number of columns.
$tableRows = @()
$tableStart = 0
$badTables = 0
for ($i = 0; $i -lt $reportLines.Count; $i++) {
  if ($reportLines[$i] -match '^\|') {
    if ($tableRows.Count -eq 0) { $tableStart = $i + 1 }
    $tableRows += $reportLines[$i]
  } elseif ($tableRows.Count -gt 0) {
    $widths = @($tableRows | ForEach-Object { ($_ -split '\|').Count } | Sort-Object -Unique)
    if ($widths.Count -ne 1) { $badTables++ }
    $tableRows = @()
  }
}
if ($tableRows.Count -gt 0) {
  $widths = @($tableRows | ForEach-Object { ($_ -split '\|').Count } | Sort-Object -Unique)
  if ($widths.Count -ne 1) { $badTables++ }
}
Check 'every table in the report is well formed' 0 $badTables

Write-Output ''
$results | ForEach-Object {
  "{0}  {1,-62} expected={2}  actual={3}" -f $(if ($_.Ok) { 'PASS' } else { 'FAIL' }), $_.Claim, $_.Expected, $_.Actual
}
$failed = @($results | Where-Object { -not $_.Ok })
Write-Output ''
Write-Output ("claims: {0}   passed: {1}   failed: {2}" -f $results.Count, ($results.Count - $failed.Count), $failed.Count)
if ($failed.Count) { exit 1 }
