# Claude layout add-on

Three parts:

- **Claude Desktop extension (recommended)**: download [`desktop-extension/claude-layout.mcpb`](desktop-extension/claude-layout.mcpb?raw=1), then in Claude: Developer > Extensions > Install Extension... Pick your picture, tick Developer > Enable Main Process Debugger, and your wallpaper appears by itself. See [its README](desktop-extension/README.md).
- **Desktop layout scripts (Windows)**: in [`desktop-layout/`](desktop-layout/). The same look with Layout-On/Off .bat files.
- **Claude Code mod**: the official plugin below, for Code-tab sessions.

A custom layout for the Claude desktop (and mobile) app with a single switch.

- **On**: your wallpaper fills the whole window behind the app (the sidebar and panels are frosted over it) and the chat gets rounded bubbles.
- **Off**: Claude goes back to its normal look.

## Use

- `/layout on` or `/layout off`, or just `/layout` to flip it. The **Layout** panel that opens has the On and Off buttons.
- Your choice is remembered between sessions.

The terminal and editors don't draw wallpapers. Add-ons can't move or hide the app's sidebar (pins, Scheduled, Artifacts) or its window layout.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install wallpaper --marketplace PhamAnhHoangg/Claude-layout-add-on
```

Answer `y` to add the marketplace, then pick a scope (user is first). From a shell:

```
claude plugin install wallpaper --marketplace PhamAnhHoangg/Claude-layout-add-on
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `PhamAnhHoangg/Claude-layout-add-on`, then Add plugin.

To get a newer version after installing: `claude plugin update wallpaper`, then `/reload-plugins`.

## Changing the wallpaper

Wallpapers must be pure vector SVG (no photos or embedded images). Replace `WALLPAPER` in `hooks/scenes.ts` with your own SVG and `alt` text.
