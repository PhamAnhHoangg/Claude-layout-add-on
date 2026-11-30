# Claude Layout (Claude Desktop extension)

Your own wallpaper behind Claude's chats, with frosted panels, floating picture
cards and a 🎨 settings button for transparency and blur.

## Install
1. Download [`claude-layout.mcpb`](claude-layout.mcpb?raw=1), then double-click it (or Claude > Settings > Extensions > Advanced settings > Install extension).
2. Pick your wallpaper picture when asked.

## Use
1. Claude menu (☰) > Developer > **Enable Main Process Debugger** (tick it).
   First time only: Help > Troubleshooting > Enable Developer Mode.
2. In any chat say **"turn my layout on"** (or "off"). Approve the tool when Claude asks.
3. Click 🎨 at the bottom right (or Ctrl+Shift+L) for the sliders.

After Claude restarts, just tick the debugger again: the layout comes back by
itself within a few seconds ("Turn on by itself" in the extension settings).
Claude closes the debugger after 15 minutes; the layout stays until Claude
restarts. Saying "turn my layout off" pauses the automatic turn-on.

## Privacy
Connects only to 127.0.0.1:9229 on your own computer, adds one stylesheet and
the settings button to Claude's windows, and disconnects. Reads no chats,
sends nothing to the internet. Slider settings stay in Claude's local storage.
