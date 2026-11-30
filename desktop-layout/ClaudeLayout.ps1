# Claude Layout: puts your wallpaper behind the Claude desktop app's chats.
#
# How it works: Claude's own "Enable Main Process Debugger" option (Developer
# menu) opens a local debugging port, 127.0.0.1:9229. This script connects to
# that port ON THIS COMPUTER ONLY and asks Claude to add one stylesheet
# (layout.css, with your picture inside it) to its claude.ai windows. It runs
# no code inside the chat pages, sends nothing over the internet, and keeps
# nothing running after it finishes. Off removes the stylesheet.
#
# Usage: Layout-On.bat / Layout-Off.bat, or
#   powershell -ExecutionPolicy Bypass -File ClaudeLayout.ps1 -Mode On|Off|Inspect
# Inspect (Inspect.bat) writes inspect.txt: which page layers have a solid
# background (tag, class names, colour). No chat text is read.

param([ValidateSet('On', 'Off', 'Inspect')][string]$Mode = 'On')

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms, System.Drawing, System.Web

$Here = Split-Path -Parent $MyInvocation.MyCommand.Path
$Port = 9229
$Title = 'Claude Layout'

function Say([string]$text, [string]$icon = 'Information') {
  [void][Windows.Forms.MessageBox]::Show($text, $Title, 'OK', $icon)
}

# ---------- permission, asked once ----------
$ConsentFile = Join-Path $Here 'consent.txt'
if ($Mode -eq 'On' -and -not (Test-Path $ConsentFile)) {
  $ask = @"
Claude Layout needs your permission.

To change how the Claude desktop app looks, it connects to Claude's "Main Process Debugger" on this computer (127.0.0.1:$Port) and adds a stylesheet with your wallpaper.

- It only talks to Claude on this PC. Nothing is sent to the internet.
- It does not read your chats or your account.
- While the debugger is ON, other programs on this PC could also control Claude. Turn it off when you don't need the layout (Claude menu > Developer > Enable Main Process Debugger).

Allow Claude Layout to connect?
"@
  $answer = [Windows.Forms.MessageBox]::Show($ask, $Title, 'YesNo', 'Warning')
  if ($answer -ne 'Yes') { exit 1 }
  Set-Content -Path $ConsentFile -Value "Allowed on $(Get-Date -Format s)"
}

# ---------- find Claude's local debugger ----------
function Get-Target {
  try {
    $list = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/json/list" -TimeoutSec 3
    return @($list | Where-Object { $_.webSocketDebuggerUrl -like 'ws://127.0.0.1:*' })[0]
  } catch { return $null }
}

$target = Get-Target
if (-not $target) {
  if ($Mode -eq 'Off') { Say 'Claude Layout is off (Claude''s debugger isn''t running).'; exit 0 }
  Say @"
Claude Layout couldn't reach Claude.

1. Open the Claude desktop app.
2. Menu (top-left) > Help > Troubleshooting > Enable Developer Mode (only needed once).
3. Menu > Developer > Enable Main Process Debugger (needed again after Claude restarts).

Then run Layout-On again.
"@ 'Warning'
  exit 1
}

# ---------- build the stylesheet (On only) ----------
function Get-WallpaperDataUrl {
  $pic = Get-ChildItem -Path $Here -File | Where-Object { $_.BaseName -eq 'wallpaper' -and $_.Extension -match '^\.(jpe?g|png|webp|bmp)$' } | Select-Object -First 1
  if (-not $pic) { return '' }
  # Shrink big pictures to 2560px wide so the stylesheet stays small.
  $img = [Drawing.Image]::FromFile($pic.FullName)
  try {
    $scale = [Math]::Min(1.0, 2560.0 / $img.Width)
    $w = [int]($img.Width * $scale); $h = [int]($img.Height * $scale)
    $bmp = New-Object Drawing.Bitmap $w, $h
    $g = [Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = 'HighQualityBicubic'
    $g.DrawImage($img, 0, 0, $w, $h)
    $g.Dispose()
    $codec = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
    $params = New-Object Drawing.Imaging.EncoderParameters 1
    $params.Param[0] = New-Object Drawing.Imaging.EncoderParameter ([Drawing.Imaging.Encoder]::Quality), 85L
    $ms = New-Object IO.MemoryStream
    $bmp.Save($ms, $codec, $params)
    $bmp.Dispose()
    return 'data:image/jpeg;base64,' + [Convert]::ToBase64String($ms.ToArray())
  } finally { $img.Dispose() }
}

$css = ''
$panel = ''
if ($Mode -eq 'On') {
  $panelFile = Join-Path $Here 'panel.js'
  if (Test-Path $panelFile) { $panel = [IO.File]::ReadAllText($panelFile) }
  $wallpaper = Get-WallpaperDataUrl
  if (-not $wallpaper) { Say 'Put your picture in this folder named wallpaper.jpg (or .png), then run Layout-On again.' 'Warning'; exit 1 }
  $css = [IO.File]::ReadAllText((Join-Path $Here 'layout.css')).Replace('__WALLPAPER__', $wallpaper)
}

# ---------- what Claude's main process runs ----------
# Adds (On) or removes (Off) one stylesheet in claude.ai windows, and re-adds
# it when a window reloads while On, plus the settings panel (panel.js) with
# sliders. Off removes both. No network.
$expr = @'
(() => {
  const req = typeof require === 'function' ? require : process.mainModule.require.bind(process.mainModule);
  const { app, webContents, nativeTheme } = req('electron');
  const st = globalThis.__claudeLayout || (globalThis.__claudeLayout = { keys: new Map(), watched: new WeakSet(), hooked: false, on: false, css: '', panel: '' });
  const isClaude = wc => { try { return !wc.isDestroyed() && /^https:\/\/([a-z0-9-]+\.)?claude\.ai\//i.test(wc.getURL()); } catch (e) { return false; } };
  const remove = wc => {
    if (isClaude(wc)) { try { wc.executeJavaScript('window.__clPanelRemove && window.__clPanelRemove()').catch(() => {}); } catch (e) {} }
    const key = st.keys.get(wc.id); if (key) { st.keys.delete(wc.id); try { wc.removeInsertedCSS(key).catch(() => {}); } catch (e) {} }
  };
  const apply = wc => {
    if (!st.on || !isClaude(wc)) return;
    remove(wc);
    wc.insertCSS(st.css).then(key => { st.keys.set(wc.id, key); }).catch(() => {});
    if (st.panel) { try { wc.executeJavaScript(st.panel).catch(() => {}); } catch (e) {} }
  };
  const watch = wc => {
    if (st.watched.has(wc)) return;
    st.watched.add(wc);
    wc.on('did-finish-load', () => { st.keys.delete(wc.id); apply(wc); });
    wc.once('destroyed', () => st.keys.delete(wc.id));
  };
  if (!st.hooked) { st.hooked = true; app.on('web-contents-created', (_e, wc) => watch(wc)); }
  st.on = __ON__;
  st.panel = __PANEL__;
  const isDark = (() => { try { return nativeTheme.shouldUseDarkColors; } catch (e) { return true; } })();
  st.css = __CSS__.split('__BASE__').join(isDark ? '#17171c' : '#fbfaf7');
  const all = webContents.getAllWebContents();
  all.forEach(watch);
  all.forEach(wc => (st.on ? apply(wc) : remove(wc)));
  const urls = all.map(wc => { try { return (isClaude(wc) ? '[styled] ' : '[skipped] ') + wc.getURL().slice(0, 80); } catch (e) { return '[?]'; } });
  return (st.on ? 'on' : 'off') + ':' + all.filter(isClaude).length + '\n' + (isDark ? 'dark mode' : 'light mode') + '\n' + urls.join('\n');
})()
'@
if ($Mode -eq 'Inspect') {
  $expr = @'
(() => {
  const req = typeof require === 'function' ? require : process.mainModule.require.bind(process.mainModule);
  const { webContents } = req('electron');
  const page = `(() => {
    const out = [];
    const h = document.documentElement;
    out.push('html class=' + h.className + ' data-theme=' + (h.dataset.theme || '') + ' data-mode=' + (h.dataset.mode || '') + ' color-scheme=' + getComputedStyle(h).colorScheme);
    const bb = getComputedStyle(document.body, '::before');
    out.push('body::before content=' + bb.content + ' z=' + bb.zIndex + ' pos=' + bb.position + ' anim=' + bb.animationName + ' bg=' + bb.backgroundImage.slice(0, 60) + ' size=' + bb.width + 'x' + bb.height);
    out.push('html bg=' + getComputedStyle(h).backgroundImage.slice(0, 60) + ' color=' + getComputedStyle(h).backgroundColor);
    out.push('body: pos=' + getComputedStyle(document.body).position + ' z=' + getComputedStyle(document.body).zIndex + ' transform=' + getComputedStyle(document.body).transform + ' isolation=' + getComputedStyle(document.body).isolation);
    out.push('testids: ' + [...new Set([...document.querySelectorAll('[data-testid]')].map(e => e.dataset.testid))].slice(0, 60).join(', '));
    const tokens = new Set();
    document.querySelectorAll('[class]').forEach(e => { if (typeof e.className === 'string') e.className.split(/\\s+/).forEach(t => { if (/message|response|font-|prose|bubble|chat|composer|input|attachment|file|thumb/i.test(t)) tokens.add(t); }); });
    out.push('classes: ' + [...tokens].slice(0, 120).join(' '));
    const pts = [[0.5, 0.3], [0.5, 0.6], [0.5, 0.92], [0.07, 0.4]];
    for (const [x, y] of pts) {
      out.push('@ ' + x + ',' + y);
      for (const el of document.elementsFromPoint(innerWidth * x, innerHeight * y).slice(0, 14)) {
        const cls = (typeof el.className === 'string' ? el.className : '').slice(0, 140);
        out.push('  ' + el.tagName.toLowerCase() + (el.dataset.testid ? '[testid=' + el.dataset.testid + ']' : '') + ' [' + cls + ']');
      }
    }
    return out.join('\\n');
  })()`;
  const wc = webContents.getAllWebContents().find(w => { try { return /^https:\/\/([a-z0-9-]+\.)?claude\.ai\//i.test(w.getURL()); } catch (e) { return false; } });
  return wc ? wc.executeJavaScript(page) : 'no claude.ai window';
})()
'@
}
$on = if ($Mode -eq 'On') { 'true' } else { 'false' }
$expr = $expr.Replace('__ON__', $on).Replace('__PANEL__', [Web.HttpUtility]::JavaScriptStringEncode($panel, $true)).Replace('__CSS__', [Web.HttpUtility]::JavaScriptStringEncode($css, $true))

# ---------- send it over the local DevTools connection ----------
$ws = New-Object Net.WebSockets.ClientWebSocket
$none = [Threading.CancellationToken]::None
if (-not $ws.ConnectAsync([Uri]$target.webSocketDebuggerUrl, $none).Wait(5000)) { Say 'Couldn''t connect to Claude''s debugger.' 'Error'; exit 1 }
try {
  $msg = '{"id":1,"method":"Runtime.evaluate","params":{"expression":' + [Web.HttpUtility]::JavaScriptStringEncode($expr, $true) + ',"includeCommandLineAPI":true,"returnByValue":true,"awaitPromise":true}}'
  $bytes = [Text.Encoding]::UTF8.GetBytes($msg)
  [void]$ws.SendAsync((New-Object 'ArraySegment[byte]' -ArgumentList (, $bytes)), 'Text', $true, $none).Wait(15000)

  # Read until the reply to id 1 arrives (skip other messages).
  $buf = New-Object byte[] 65536
  $reply = ''
  $deadline = (Get-Date).AddSeconds(10)
  while ((Get-Date) -lt $deadline) {
    $sb = New-Object Text.StringBuilder
    do {
      $t = $ws.ReceiveAsync((New-Object 'ArraySegment[byte]' -ArgumentList (, $buf)), $none)
      if (-not $t.Wait(10000)) { break }
      [void]$sb.Append([Text.Encoding]::UTF8.GetString($buf, 0, $t.Result.Count))
    } while (-not $t.Result.EndOfMessage)
    $reply = $sb.ToString()
    if ($reply -match '"id"\s*:\s*1\b') { break }
  }
} finally { $ws.Dispose() }

$value = ''
try { $value = ($reply | ConvertFrom-Json).result.result.value } catch {}

if ($Mode -eq 'Inspect') {
  $outFile = Join-Path $Here 'inspect.txt'
  Set-Content -Path $outFile -Value $value -Encoding UTF8
  Set-Clipboard -Value $value
  Say "Saved to inspect.txt and copied to the clipboard. Paste it to Claude (Ctrl+V)."
} elseif ($Mode -eq 'On') {
  if ($value -like 'on:*') { Say "Layout on. Your wallpaper should show in Claude now.`n`nTo change transparency, blur and more, click the round palette button at the bottom right of Claude, or press Ctrl+Shift+L.`n`nWhen you're done, run Layout-Off, then untick Claude menu > Developer > Enable Main Process Debugger.`n`nWindows found (for troubleshooting):`n$($value.Substring($value.IndexOf("`n") + 1))" }
  else { Say "Claude didn't confirm the change. Reply was:`n$reply" 'Warning' }
} else {
  Say "Layout off. Claude is back to normal.`n`nFor safety, now untick Claude menu > Developer > Enable Main Process Debugger (or fully quit Claude)."
}
