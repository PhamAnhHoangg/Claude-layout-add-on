# Claude Layout (Windows, Claude desktop app)

Puts your own wallpaper behind the Claude desktop app's normal chats (not just the Code tab), with frosted panels so text stays readable. One switch: **Layout-On** and **Layout-Off**.

## Set up (once)
1. Put your picture in this folder as `wallpaper.jpg` (or `.png`).
2. In Claude: menu (top-left) > **Help > Troubleshooting > Enable Developer Mode**.

## Turn on
1. In Claude: menu > **Developer > Enable Main Process Debugger** (needed again after Claude fully restarts).
2. Double-click **Layout-On.bat**. The first time, it asks your permission.
   If Windows shows "protected your PC", click **More info > Run anyway**.

## Troubleshooting
If the picture doesn't show, run **Inspect.bat** with a chat open. It copies a short list of the page's layers and colours (no chat text) to share when asking for help.

## Settings panel
While the layout is on, a round 🎨 button sits at the bottom right of Claude (or press **Ctrl+Shift+L**). Its sliders change the wallpaper dimming, how solid the messages, chat box and sidebar are, blur, dark edges, centre glow and drift speed, live. There's also "Keep the wallpaper still" and "Reset to defaults". Settings are saved on your PC only.

## Turn off
Double-click **Layout-Off.bat**, then untick **Developer > Enable Main Process Debugger** in Claude.

## What it does, and doesn't
- Connects only to Claude on your own PC (`127.0.0.1:9229`), adds one stylesheet, `layout.css`, with your picture inside it, and the settings button (`panel.js`).
- Sends nothing to the internet, reads no chats, installs nothing, and doesn't run in the background or at startup.
- Prefer one click instead of .bat files? Use the Claude Desktop extension in [`../desktop-extension/`](../desktop-extension/).
- While Claude's debugger is on, other programs on your PC could control Claude too. That's why Off reminds you to untick it.
- Unofficial: a Claude update can change the page and need `layout.css` tweaks.
