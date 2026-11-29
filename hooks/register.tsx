import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { WALLPAPER } from './scenes'

// One switch. On: your wallpaper behind the whole app plus rounded chat
// bubbles. Off: Claude's normal look.

const PANEL = 'layout'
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

const draw = async ($: EngineInterface) => {
  try {
    const set = await $.theme.set(LOOK)
    $.ui.status(set.isDrawn ? undefined : `Layout: ${set.reason}`)
  } catch (error) {
    // An app build that takes no `style` still gets the wallpaper.
    $.ui.log(String(error))
    await $.theme.set({ backdrop: LOOK.backdrop })
  }
}

const turnOn = async ($: EngineInterface) => {
  await $.store.set('on', true)
  await draw($)
}

const turnOff = async ($: EngineInterface) => {
  await $.store.set('on', false)
  await $.theme.clear()
  $.ui.status(undefined)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'layout',
      description: 'Turn your layout on or off',
      argumentHint: '[on|off]',
    })
    if (await isOn($)) {
      await draw($)
    }
    return next(e)
  })

  on('command.run', { command: 'layout' }, async ($, e) => {
    const word = e.args.trim().toLowerCase()
    const wantsOn = word === 'on' || (word === '' && !(await isOn($)))

    if (word !== '' && word !== 'on' && word !== 'off') {
      return { text: 'Use /layout on or /layout off.' }
    }
    await (wantsOn ? turnOn($) : turnOff($))
    await $.ui.open({ id: PANEL, title: 'Layout' })
    return { text: wantsOn ? 'Layout on.' : 'Layout off.' }
  })

  // The panel: one On/Off switch.
  on('ui.render', { component: 'Pane', requestId: PANEL }, async ($, e) => {
    const { Box, Button, Text } = $.ui.resolve(e)
    const isOnNow = await isOn($)
    return (
      <Box flexDirection="column" gap={1}>
        <Text bold>Layout is {isOnNow ? 'on' : 'off'}</Text>
        <Box gap={1}>
          <Button key="on" label={isOnNow ? '● On' : '○ On'} onPress={() => turnOn($)} />
          <Button key="off" label={isOnNow ? '○ Off' : '● Off'} onPress={() => turnOff($)} />
        </Box>
      </Box>
    )
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== SCENE) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    return <Svg source={WALLPAPER.svg} alt={WALLPAPER.alt} isInteractive />
  })
}
