# Changelog

## 0.10.1 (2026-12-01)
- Fixed: a big or forwarded picture's card stretched into a huge dark box. Cards now shrink-wrap the picture and never grow wider than the chat.

## 0.10.0 (2026-11-30)
- Extension turns itself on: after Claude restarts, tick Developer > Enable Main Process Debugger and the layout comes back within a few seconds, no chat needed. "Turn my layout off" pauses this. Option "Turn on by itself" in the extension settings.

## 0.9.0 (2026-11-30)
- **New: Claude Desktop extension** (`desktop-extension/claude-layout.mcpb`). Install from Developer > Extensions > Install Extension..., pick your picture, then say "turn my layout on" or "off" in any chat. No .bat files, no extra software (uses Claude's own Node). Connects only to `127.0.0.1`.
- Claude closes its debugger after 15 minutes; the layout stays on until Claude restarts.

## 0.8.0 (2026-11-30)
- Depth: the wallpaper slowly drifts and zooms, with dark edges and a soft centre glow.
- Correct dark/light veil, taken from Claude's own theme setting.
- Frosted panels now target Claude's real page parts: sidebar, your messages, Claude's replies and the chat box. Roomier bubbles for your messages.
- Messages and the chat box fade in gently.
- Pictures and files sit on soft frosted floating cards that lift on hover, so they stand out from the wallpaper.
- See-through sidebar with your pins (own transparency and blur).
- **Settings panel**: 🎨 button (bottom right) or Ctrl+Shift+L, with live sliders for dimming, panel and sidebar solidness, blur, dark edges, glow and drift speed, "Keep the wallpaper still" and "Reset to defaults". Saved on your PC only.
- Respects "reduce motion".

## 0.7.0 (2026-11-30)
- **New: desktop layout for normal chats (Windows).** `desktop-layout/` puts your own picture behind every chat in the Claude desktop app, not only the Code tab.
  - `Layout-On.bat` / `Layout-Off.bat`, with a one-time permission prompt before it connects.
  - Uses Claude's own Developer > Enable Main Process Debugger, talks only to `127.0.0.1`, adds one stylesheet, sends nothing online and doesn't start with Windows.
  - Picture is dimmed in Claude's own light/dark colour so text stays readable; frosted panels for the sidebar, messages and chat box; soft glow behind text.
  - `Inspect.bat` reports which page layers cover the wallpaper, for troubleshooting.
  - Your picture stays on your PC (`wallpaper.jpg` is git-ignored).
- Mod: the layout tool now says whether the wallpaper was actually drawn, or why not.

## 0.6.0 (2026-11-30)
- Mod: replaced the `/layout` command with two skills, `/layout-on` and `/layout-off`, backed by a `layout` tool.
- Fixed the On/Off switch not reading "on" or "off".

## 0.4.0 (2026-11-29)
- Simplified to a single On/Off switch: wallpaper plus rounded chat bubbles.

## 0.3.0 (2026-11-29)
- Added "Compact tool calls" (later removed in 0.4.0).

## 0.2.0 (2026-11-29)
- Layout with a control panel, chat styles and a control bar.

## 0.1.0 (2026-11-29)
- First version: four animated vector wallpapers behind Claude Code sessions.
