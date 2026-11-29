# Claude layout add-on

A custom layout for the Claude desktop (and mobile) app with a single switch.

- **On**: an animated wallpaper behind the app, restyled chat bubbles, a **Layout** control panel beside the chat and a small control bar above the message box.
- **Off**: Claude goes back to its normal look.

## Use

- `/layout on` turns the layout on, `/layout off` turns it off, `/layout` flips it.
- In the **Layout** panel: pick a wallpaper (Sunset mountains, Moonlit ocean, Northern lights, Cherry blossom) and a chat style (Bubbles, Cards, Minimal), or turn it off.
- **Hide clutter** in the panel: *Compact tool calls* shrinks each tool call to one quiet line.
- In the bar above the message box: **Next wallpaper**, **Panel** (reopens the panel) and **Off**.

Your choices are remembered between sessions. The terminal and editors don't draw wallpapers or chat styles. Add-ons can only reach the conversation area (messages, tool calls, the message box area, panels and the background). The app's sidebar (pins, Scheduled, Artifacts and so on) and window layout can't be moved or hidden by an add-on.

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

## Adding a wallpaper

Wallpapers must be pure vector SVG (no photos or embedded images). Add an entry to `hooks/scenes.ts` with an `id`, `name`, `alt` text and the SVG source.
