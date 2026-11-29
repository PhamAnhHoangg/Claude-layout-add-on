# Wallpaper

Puts an animated, hand-drawn vector wallpaper behind the Claude desktop (and mobile) app. The chat panels stay frosted over it so text remains readable.

## Use

- `/wallpaper sunset` | `ocean` | `aurora` | `sakura` picks a wallpaper (remembered across sessions)
- `/wallpaper veil light|medium|strong` changes how strongly the panels are frosted
- `/wallpaper list` shows the choices, `/wallpaper off` turns it off

Sunset mountains is the default. The terminal and editors draw no wallpaper.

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

## Adding a wallpaper

Wallpapers must be pure vector SVG (no photos or embedded images). Add an entry to `hooks/scenes.ts` with an `id`, `name`, `alt` text and the SVG source.
