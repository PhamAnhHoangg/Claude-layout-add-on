# Changelog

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
