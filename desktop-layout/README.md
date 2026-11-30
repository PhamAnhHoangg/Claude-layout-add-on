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

To change how dim the picture is or how solid the panels are, edit the numbers at the top of `layout.css` and run Layout-On again.

## Turn off
Double-click **Layout-Off.bat**, then untick **Developer > Enable Main Process Debugger** in Claude.

## What it does, and doesn't
- Connects only to Claude on your own PC (`127.0.0.1:9229`) and adds one stylesheet, `layout.css`, with your picture inside it.
- Runs no scripts inside the chat pages, sends nothing to the internet, reads no chats, installs nothing, and doesn't run in the background or at startup.
- While Claude's debugger is on, other programs on your PC could control Claude too. That's why Off reminds you to untick it.
- Unofficial: a Claude update can change the page and need `layout.css` tweaks.
