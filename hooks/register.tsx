import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { WALLPAPER } from './scenes'

// Two skills, /layout-on and /layout-off, call the layout tool. On: your
// wallpaper behind the whole app plus rounded chat bubbles. Off: Claude's
// normal look.

const SCENE = 'favorite'

const shadow = { y: 4, blur: 14, color: '#0000004d' } as const

const LOOK: ThemeSetArgs = {
  backdrop: { scene: SCENE, glass: { blur: 18, opacity: 0.55 } },
  style: {
    UserMessage: { backgroundColor: 'surface-2', radius: [20, 20, 6, 20], paddingX: 16, paddingY: 12, shadow },
    AssistantMessage: { backgroundColor: 'surface-1', radius: [6, 20, 20, 20], paddingX: 18, paddingY: 14, shadow },
    ToolUse: { backgroundColor: 'surface-1', radius: 12, paddingX: 10 },
  },
}

const isOn = async ($: EngineInterface) => (await $.store.get('on')) === true

// Says whether a surface draws it, so the person hears why when nothing shows.
const draw = async ($: EngineInterface): Promise<string> => {
  let set
  try {
    set = await $.theme.set(LOOK)
  } catch (error) {
    // An app build that takes no `style` still gets the wallpaper.
    $.ui.log(String(error))
    set = await $.theme.set({ backdrop: LOOK.backdrop })
  }
  $.ui.status(set.isDrawn ? undefined : `Layout: ${set.reason}`)
  return set.isDrawn ? 'drawn' : `not drawn here: ${set.reason}`
}

const turnOn = async ($: EngineInterface): Promise<string> => {
  await $.store.set('on', true)
  return draw($)
}

const turnOff = async ($: EngineInterface): Promise<string> => {
  await $.store.set('on', false)
  await $.theme.clear()
  $.ui.status(undefined)
  return 'cleared'
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // A tool Claude can call, so the layout-on and layout-off skills work in any chat.
    await $.tool.register({
      name: 'layout',
      description: 'Turns the person\'s custom Claude layout (wallpaper and chat bubbles) on or off. Call it when the person asks to turn their layout or wallpaper on or off.',
      inputSchema: {
        type: 'object',
        properties: { mode: { type: 'string', enum: ['on', 'off'] } },
        required: ['mode'],
      },
      isDeferred: false,
    })
    if (await isOn($)) {
      await draw($)
    }
    return next(e)
  })

  on('tool.run', { tool: 'mcp__wallpaper__layout' }, async ($, e) => {
    const mode = (e as { mode?: unknown }).mode
    if (mode !== 'on' && mode !== 'off') {
      return { deny: 'mode must be "on" or "off".' }
    }
    const how = await (mode === 'on' ? turnOn($) : turnOff($))
    return { result: `Layout ${mode} (${how}).` }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== SCENE) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    return <Svg source={WALLPAPER.svg} alt={WALLPAPER.alt} isInteractive />
  })
}
