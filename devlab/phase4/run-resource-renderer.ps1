$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$harness = Join-Path $repoRoot 'devlab\harness'
$report = Join-Path $repoRoot 'resource-renderer-results'
$cache = $null
$scratch = $null
$ruleName = $null
$courseLog = $null
$activeWdioLog = $null
$exitCode = 0
$reportCreated = $false
$script:ownedLauncherPids = [System.Collections.Generic.HashSet[int]]::new()

function Write-Utf8NoBom {
    param(
        [Parameter(Mandatory)][string]$Path,
        [Parameter(Mandatory)][AllowEmptyString()][string]$Content
    )
    $encoding = New-Object -TypeName System.Text.UTF8Encoding -ArgumentList $false
    [System.IO.File]::WriteAllText($Path, $Content, $encoding)
}
function Assert-InteractiveDesktop {
    if (-not [Environment]::UserInteractive) {
        throw 'Obsidian desktop tests require an interactive Windows logon session. Run the self-hosted GitHub Actions runner interactively, not as a Session 0 Windows service.'
    }
    $sessionId = (Get-Process -Id $PID).SessionId
    if ($sessionId -eq 0) {
        throw 'The self-hosted runner is in Windows Session 0. Start the runner from an elevated interactive desktop session before running Obsidian UI tests.'
    }
}
function Assert-Administrator {
    $identity = [Security.Principal.WindowsIdentity]::GetCurrent()
    $principal = [Security.Principal.WindowsPrincipal]::new($identity)
    if (-not $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
        throw 'Windows self-hosted runner must execute this job elevated (Administrator) to create the temporary Obsidian egress firewall rule. No online fallback is permitted.'
    }
}
function Set-DevLabEnvironment {
    param([Parameter(Mandatory)][string]$Root, [switch]$Offline)
    $env:DEVLAB_ROOT = $Root
    $env:DEVLAB_PLUGIN_PATH = 'plugin'
    $env:DEVLAB_VAULT_PATH = 'vault'
    $env:DEVLAB_SPECS_PATH = 'specs'
    $env:DEVLAB_EXTRAS = '[]'
    $env:DEVLAB_OBSIDIAN_VERSION = '1.15.1'
    $env:DEVLAB_INSTALLER_VERSION = '1.5.8'
    $env:DEVLAB_MOCHA_TIMEOUT_MS = '180000'
    $env:DEVLAB_CACHE_DIR = $cache
    if ($Offline) {
        $env:DEVLAB_NETWORK_ISOLATED = '1'
        $env:DEVLAB_WINDOWS_EGRESS_BLOCKED = '1'
    } else {
        Remove-Item Env:DEVLAB_NETWORK_ISOLATED -ErrorAction SilentlyContinue
        Remove-Item Env:DEVLAB_WINDOWS_EGRESS_BLOCKED -ErrorAction SilentlyContinue
    }
}
function Invoke-Prepare {
    param([Parameter(Mandatory)][string]$Root)
    Set-DevLabEnvironment -Root $Root
    & node (Join-Path $harness 'scripts\prepare.mjs')
    if ($LASTEXITCODE -ne 0) { throw "DevLab fixture preparation failed with exit code $LASTEXITCODE." }
}
function Invoke-Wdio {
    param([Parameter(Mandatory)][string]$Root, [Parameter(Mandatory)][string]$LogPath, [switch]$Offline)
    Set-DevLabEnvironment -Root $Root -Offline:$Offline
    $beforePids = [System.Collections.Generic.HashSet[int]]::new()
    foreach ($process in @(Get-LauncherProcesses)) { $beforePids.Add([int]$process.ProcessId) | Out-Null }
    $script:activeWdioLog = $LogPath
    $stdoutPath = $LogPath + '.stdout'
    $stderrPath = $LogPath + '.stderr'
    Write-Output ("DEVLAB_STAGE wdio-start root=" + $Root + " time=" + (Get-Date -Format o))
    try {
        # PowerShell 5.1 can turn redirected native stderr into RemoteException records.
        # With ErrorActionPreference=Stop this may abort Tee-Object before WDIO reports its real exit.
        # Capture both native streams as files through cmd.exe, then merge them into the diagnostic log.
        $command = 'npm.cmd run test:e2e'
        $process = Start-Process -FilePath $env:ComSpec -ArgumentList @('/d','/s','/c', $command) -WorkingDirectory $harness -NoNewWindow -Wait -PassThru -RedirectStandardOutput $stdoutPath -RedirectStandardError $stderrPath
        $code = $process.ExitCode
        $outText = if (Test-Path -LiteralPath $stdoutPath) { [IO.File]::ReadAllText($stdoutPath) } else { '' }
        $errText = if (Test-Path -LiteralPath $stderrPath) { [IO.File]::ReadAllText($stderrPath) } else { '' }
        $combined = $outText + [Environment]::NewLine + '[stderr]' + [Environment]::NewLine + $errText
        Write-Utf8NoBom -Path $LogPath -Content $combined
        if ($outText) { Write-Output $outText }
        if ($errText) { Write-Output ('WDIO_STDERR_CAPTURED ' + $errText) }
        Write-Output ("DEVLAB_STAGE wdio-exit code=" + $code + " time=" + (Get-Date -Format o))
    } finally {
        Capture-OwnedLauncherProcesses -Before $beforePids
    }
    if ($code -ne 0) { throw "WebdriverIO/Obsidian run failed with exit code $code. See the sanitized failure artifact." }
}
function Get-ObsidianExecutable {
    $exeFiles = @(Get-ChildItem -LiteralPath $cache -Filter 'Obsidian.exe' -File -Recurse -ErrorAction SilentlyContinue)
    $paths = @($exeFiles | ForEach-Object { [IO.Path]::GetFullPath($_.FullName) } | Sort-Object -Unique)
    if ($paths.Count -ne 1) {
        throw "Expected exactly one cached Obsidian.exe after the warm-up run; found $($paths.Count). Refusing to guess which executable to isolate."
    }
    return $paths[0]
}
function Get-LauncherProcesses {
    return @(Get-CimInstance Win32_Process -Filter "Name='Obsidian.exe'" |
        Where-Object { $_.CommandLine -and $_.CommandLine.Contains('--tag=obsidian-launcher') })
}
function Assert-NoPreexistingLauncher {
    $processes = @(Get-LauncherProcesses)
    if ($processes.Count -gt 0) {
        throw 'A pre-existing obsidian-launcher test process is running. Stop the previous test cleanly before starting another run.'
    }
}
function Capture-OwnedLauncherProcesses {
    param([Parameter(Mandatory)][AllowEmptyCollection()][System.Collections.Generic.HashSet[int]]$Before)
    foreach ($process in @(Get-LauncherProcesses)) {
        $processId = [int]$process.ProcessId
        if (-not $Before.Contains($processId)) {
            $script:ownedLauncherPids.Add($processId) | Out-Null
        }
    }
}
function Assert-OwnedLauncherStopped {
    $remaining = @(Get-LauncherProcesses | Where-Object { $script:ownedLauncherPids.Contains([int]$_.ProcessId) })
    if ($remaining.Count -gt 0) {
        throw 'WebdriverIO left a tagged Obsidian process running after the session. The run is not considered clean.'
    }
}
function Enable-ObsidianEgressBlock {
    param([Parameter(Mandatory)][string]$Executable)
    $service = Get-Service -Name MpsSvc
    if ($service.Status -ne 'Running') {
        throw 'Windows Defender Firewall service (MpsSvc) is not running. Refusing to run the renderer online.'
    }
    $profiles = @(Get-NetFirewallProfile -PolicyStore ActiveStore)
    $disabledProfiles = @($profiles | Where-Object { $_.Enabled -ne $true })
    $localRulesBlocked = @($profiles | Where-Object { $_.AllowLocalFirewallRules -eq $false })
    if ($profiles.Count -eq 0 -or $disabledProfiles.Count -gt 0 -or $localRulesBlocked.Count -gt 0) {
        throw 'Windows Defender Firewall is not enabled for every active profile. Refusing to run the renderer online.'
    }
    $script:ruleName = 'LearningCoach-DevLab-Obsidian-Egress-' + [guid]::NewGuid().ToString('N')
    $null = New-NetFirewallRule -Name $script:ruleName -DisplayName 'Learning Coach DevLab temporary Obsidian outbound block' -Description 'Temporary fail-closed egress block for the synthetic Learning Coach renderer test.' -Direction Outbound -Program $Executable -Action Block -Profile Any -Enabled True
    $rule = Get-NetFirewallRule -Name $script:ruleName -PolicyStore ActiveStore -ErrorAction Stop
    $appFilter = Get-NetFirewallApplicationFilter -AssociatedNetFirewallRule $rule -ErrorAction Stop
    if ($rule.Direction -ne 'Outbound' -or $rule.Action -ne 'Block' -or $rule.Enabled -ne 'True' -or
        [IO.Path]::GetFullPath($appFilter.Program) -ine [IO.Path]::GetFullPath($Executable)) {
        throw 'The temporary Windows Firewall rule could not be verified against the exact cached Obsidian.exe path.'
    }
    Write-Output 'Verified temporary Windows Firewall outbound block for the cached Obsidian executable.'
}
function Write-SanitizedFailure {
    param([string]$Message)
    try {
        $safe = $Message
        if ($scratch) { $safe = $safe.Replace($scratch, '[scratch]') }
        if ([string]::IsNullOrWhiteSpace($safe)) { $safe = $_.ToString() }
        if ([string]::IsNullOrWhiteSpace($safe)) { $safe = 'Unspecified PowerShell failure; inspect sanitized WDIO failure-tail artifact.' }
        $safe = $safe.Replace($repoRoot, '[repo]')
        $safe = [regex]::Replace($safe, 'https?://\S+', '[url]')
        [pscustomobject]@{
            status = 'failed'
            reason = $safe
            platform = 'win32'
            network_policy = 'Windows Firewall outbound block on Obsidian.exe; no online fallback'
        } | ConvertTo-Json -Depth 8 | ForEach-Object { Write-Utf8NoBom -Path (Join-Path $report 'failure.json') -Content $_ }
    } catch {
        Write-Warning "Could not write failure summary: $($_.Exception.Message)"
    }
    if ($courseLog -and (Test-Path -LiteralPath $courseLog)) {
        try {
            $tail = & node (Join-Path $repoRoot 'devlab\phase4\synthetic-failure-tail.mjs') $courseLog $scratch $repoRoot
            Write-Utf8NoBom -Path (Join-Path $report 'failure-tail.json') -Content ($tail -join [Environment]::NewLine)
        } catch {
            Write-Warning "Could not extract sanitized failure tail: $($_.Exception.Message)"
        }
    }
}

try {
    Assert-InteractiveDesktop
    Assert-Administrator
    Assert-NoPreexistingLauncher
    if (Test-Path -LiteralPath $report) {
        throw 'resource-renderer-results already exists. Remove or archive the previous report directory before a fresh run.'
    }
    New-Item -ItemType Directory -Path $report | Out-Null
    $reportCreated = $true
    $runnerTemp = if ($env:RUNNER_TEMP) { $env:RUNNER_TEMP } else { [IO.Path]::GetTempPath() }
    $scratch = Join-Path $runnerTemp ('learning-coach-renderer-' + [guid]::NewGuid().ToString('N'))
    $cache = Join-Path $env:LOCALAPPDATA 'obsidian-devlab-cache'
    New-Item -ItemType Directory -Path $scratch | Out-Null
    New-Item -ItemType Directory -Path $cache -Force | Out-Null
    # Reuse the manually downloaded app/installer cache and keep it outside per-run scratch cleanup.
    $downloadedCache = Join-Path $env:TEMP 'obsidian-test-cache'
    if (Test-Path -LiteralPath $downloadedCache) {
        Copy-Item -Path (Join-Path $downloadedCache '*') -Destination $cache -Recurse -Force
        Write-Output ("DEVLAB_CACHE_REUSED path=" + $cache)
    }
    if (-not (Test-Path -LiteralPath (Join-Path $harness 'package.json'))) {
        throw 'Pinned local DevLab harness is missing from learning-coach-F.'
    }

    Push-Location $harness
    try {
        if (Test-Path -LiteralPath 'package-lock.json') {
            & npm.cmd ci --no-audit --no-fund
        } else {
            & npm.cmd install --no-audit --no-fund
        }
        if ($LASTEXITCODE -ne 0) { throw "Installing local DevLab harness dependencies failed with exit code $LASTEXITCODE." }
    } finally {
        Pop-Location
    }

    # Warm the pinned Obsidian app/installer using only the no-op reference plugin.
    $warm = Join-Path $scratch 'warm'
    New-Item -ItemType Directory -Path $warm -Force | Out-Null
    foreach ($name in @('plugin', 'vault', 'specs')) {
        New-Item -ItemType Directory -Path (Join-Path $warm $name) -Force | Out-Null
    }
    Copy-Item -Path (Join-Path $repoRoot 'devlab\reference\*') -Destination (Join-Path $warm 'plugin') -Recurse -Force
    Write-Utf8NoBom -Path (Join-Path $warm 'vault\Welcome.md') -Content ("# Synthetic DevLab fixture" + [Environment]::NewLine)
    @'
import {browser,expect} from "@wdio/globals";
describe("Obsidian Windows warm-up",()=>{
  it("downloads and opens the pinned app with only the no-op reference plugin",async()=>{
    expect(String(await browser.getObsidianVersion())).toBe("1.15.1");
    expect(String(await browser.getObsidianInstallerVersion())).toBe("1.5.8");
  });
});
'@ | ForEach-Object { Write-Utf8NoBom -Path (Join-Path $warm 'specs\warm.e2e.mjs') -Content $_ }
    Write-Output ("DEVLAB_STAGE warmup-prepare-start time=" + (Get-Date -Format o))
    Invoke-Prepare -Root $warm
    Write-Output ("DEVLAB_STAGE warmup-prepare-done time=" + (Get-Date -Format o))
    $warmLog = Join-Path $scratch 'warmup.log'
    Write-Output ("DEVLAB_STAGE warmup-wdio-start time=" + (Get-Date -Format o))
    Invoke-Wdio -Root $warm -LogPath $warmLog
    Write-Output ("DEVLAB_STAGE warmup-wdio-done time=" + (Get-Date -Format o))
    Assert-OwnedLauncherStopped
    $obsidianExe = Get-ObsidianExecutable

    # Build and prepare the educational-only fixture before enabling the egress block.
    $course = Join-Path $scratch 'course'
    New-Item -ItemType Directory -Path $course | Out-Null
    New-Item -ItemType Directory -Path (Join-Path $course 'specs'), (Join-Path $course 'vault') | Out-Null
    & node (Join-Path $repoRoot 'devlab\phase4\build-resource-fixture.mjs') (Join-Path $course 'plugin') |
        ForEach-Object { Write-Utf8NoBom -Path (Join-Path $report 'source.json') -Content $_ }
    if ($LASTEXITCODE -ne 0) { throw "Building the synthetic educational fixture failed with exit code $LASTEXITCODE." }
    Copy-Item -Path (Join-Path $repoRoot 'devlab\phase4\specs\*.mjs') -Destination (Join-Path $course 'specs') -Force
    Write-Utf8NoBom -Path (Join-Path $course 'vault\Welcome.md') -Content ("# Synthetic Learning Coach renderer fixture" + [Environment]::NewLine)
    & node --check (Join-Path $course 'plugin\main.js')
    if ($LASTEXITCODE -ne 0) { throw 'Generated educational-only fixture failed node --check.' }
    Write-Output ("DEVLAB_STAGE course-prepare-start time=" + (Get-Date -Format o))
    Invoke-Prepare -Root $course
    Write-Output ("DEVLAB_STAGE course-prepare-done time=" + (Get-Date -Format o))

    # Fail closed: create and verify the rule before the Learning Coach fixture is launched.
    Enable-ObsidianEgressBlock -Executable $obsidianExe
    $courseLog = Join-Path $scratch 'renderer.log'
    Write-Output ("DEVLAB_STAGE course-wdio-start time=" + (Get-Date -Format o))
    Invoke-Wdio -Root $course -LogPath $courseLog -Offline
    Write-Output ("DEVLAB_STAGE course-wdio-done time=" + (Get-Date -Format o))
    Assert-OwnedLauncherStopped

    $markers = @{}
    foreach ($marker in @('DEVLAB_ADAPTIVE_RENDERER', 'DEVLAB_RESOURCE_RENDERER', 'DEVLAB_RESOURCE_WORKER')) {
        $rows = @(Select-String -LiteralPath $courseLog -SimpleMatch $marker)
        if ($rows.Count -ne 1) { throw "Expected exactly one $marker result in the real Obsidian run; found $($rows.Count)." }
        $line = $rows[0].Line
        $offset = $line.IndexOf($marker) + $marker.Length
        $markers[$marker] = $line.Substring($offset).Trim() | ConvertFrom-Json
    }

    $adaptive = $markers['DEVLAB_ADAPTIVE_RENDERER']
    $renderer = $markers['DEVLAB_RESOURCE_RENDERER']
    $worker = $markers['DEVLAB_RESOURCE_WORKER']
    if ($adaptive.synthetic -ne $true -or $adaptive.initial -ne 'efficiency' -or
        $adaptive.balanced -ne 'balanced' -or $adaptive.performance -ne 'performance' -or
        $adaptive.high -ne $true -or $adaptive.activity -ne $true -or
        $adaptive.domEqual -ne $true -or $adaptive.job -ne 'complete' -or
        $adaptive.ran -ne 1 -or $adaptive.idle -ne $true -or $adaptive.closed -ne $true -or
        $adaptive.reserved_bytes -ne 0) {
        throw 'Adaptive renderer aggregate failed its acceptance checks.'
    }
    if ($renderer.synthetic -ne $true -or $renderer.measured_renders -ne 520 -or
        $renderer.idle_timer_active -ne $false -or $renderer.closed -ne $true) {
        throw 'Resource renderer aggregate failed its acceptance checks.'
    }
    if ($worker.synthetic -ne $true -or $worker.backend -ne 'web_worker' -or
        $worker.probe.status -ne 'completed' -or $worker.probe.value.lines -ne 2 -or
        $worker.probe.value.words -ne 4 -or $worker.worker_active -ne 0 -or
        $worker.reserved_bytes -ne 0 -or $worker.closed -ne $true) {
        throw 'Real Chromium Web Worker aggregate failed its acceptance checks.'
    }

    [pscustomobject]@{
        status = 'passed'
        platform = 'win32'
        runner = $env:RUNNER_NAME
        network_policy = 'Windows Defender Firewall outbound block on the exact cached Obsidian.exe path'
        firewall_rule_verified = $true
        obsidian_app_version = $renderer.appVersion
        obsidian_installer_version = $renderer.installerVersion
        adaptive = $adaptive
        renderer = $renderer
        worker = $worker
    } | ConvertTo-Json -Depth 20 | ForEach-Object { Write-Utf8NoBom -Path (Join-Path $report 'result.json') -Content $_ }
    Write-Output 'Windows self-hosted actual Obsidian renderer, adaptive policy and Web Worker checks passed.'
} catch {
    $exitCode = 1
    Write-Warning $_
    if ($reportCreated -and (Test-Path -LiteralPath $report)) { Write-SanitizedFailure -Message $_.Exception.Message }
} finally {
    # Terminate only PIDs observed as newly created by this script's own WDIO invocations.
    try {
        foreach ($processId in $script:ownedLauncherPids) {
            Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
        }
    } catch {
        Write-Warning "Could not clean up a tagged Obsidian test process: $($_.Exception.Message)"
        $exitCode = 1
    }
    if ($ruleName) {
        try {
            Remove-NetFirewallRule -Name $ruleName -ErrorAction Stop
            Write-Output 'Temporary Obsidian egress firewall rule removed.'
        } catch {
            Write-Warning "CRITICAL: could not remove temporary firewall rule '$ruleName': $($_.Exception.Message)"
            $exitCode = 1
        }
    }
    if ($scratch -and (Test-Path -LiteralPath $scratch)) {
        Remove-Item -LiteralPath $scratch -Recurse -Force -ErrorAction SilentlyContinue
    }
}
exit $exitCode
