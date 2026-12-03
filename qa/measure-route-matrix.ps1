param(
  [Parameter(Mandatory = $true)][string]$Base,
  [Parameter(Mandatory = $true)][string]$Out,
  [string]$Evidence = ""
)

# The eight routes the original audit reported, plus the surfaces the repair
# is required to protect: the BuildV3 workspace, its Apps hub, every /build/ai
# route and the pipeline route that failed with a refused connection.
#
# Each route is measured at the three viewport classes the repository's own
# Playwright projects use:
#
#   desktop  1440x900  devices['Desktop Chrome']
#   tablet    820x1180 devices['Desktop Chrome']
#   mobile    412x839  devices['Pixel 7'] (native, 2.625x, touch, Android UA)
#
# plus the two widths the original report named: 1600x1000 on the desktop
# profile and 1280x800 / 1024x768 on the tablet profile, which is where the
# three failures were reported.

$routes = @(
  "/wordpress",
  "/wordpress/blocks",
  "/wordpress/patterns",
  "/wordpress/plugins",
  "/wordpress/solutions",
  "/wordpress/starter-sites",
  "/wordpress/themes",
  "/work",
  "/build",
  "/build/apps",
  "/build/ai",
  "/build/ai/arena",
  "/build/ai/control",
  "/build/ai/models",
  "/build/ai/providers",
  "/build/ai/router",
  "/build/ai/senshial",
  "/build/ai/usage",
  "/build/pipeline",
  "/products",
  "/creative"
)

$widths = @(
  @{ width = 1440; height = 900; profile = "desktop" },
  @{ width = 820; height = 1180; profile = "tablet" },
  @{ width = 412; height = 839; profile = "mobile" },
  @{ width = 1600; height = 1000; profile = "desktop" },
  @{ width = 1280; height = 800; profile = "tablet" },
  @{ width = 1024; height = 768; profile = "tablet" }
)

$specs = @()
foreach ($route in $routes) {
  foreach ($w in $widths) {
    $specs += "--spec"; $specs += "$route@$($w.width)x$($w.height)@$($w.profile)"
  }
}

$args = @("qa/measure-overflow.mjs", "--base", $Base, "--out", $Out)
if ($Evidence) { $args += "--evidence"; $args += $Evidence }
$args += $specs

& node @args
exit $LASTEXITCODE
