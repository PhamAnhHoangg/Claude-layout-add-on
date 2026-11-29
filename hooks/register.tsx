import type { EngineInterface, Register, ThemeSetArgs, ThemeStyle } from 'claude-code'

import { SCENES } from './scenes'

// One switch: On puts the custom layout on (wallpaper, styled chat, control
// panel and bar); Off clears it back to Claude's normal look.

const PANEL = 'layout-panel'
const PANEL_TITLE = 'Layout'

type ChatStyle = 'bubbles' | 'cards' | 'minimal'
const CHAT_STYLES: readonly { id: ChatStyle; name: string }[] = [
  { id: 'bubbles', name: 'Bubbles' },
  { id: 'cards', name: 'Cards' },
  { id: 'minimal', name: 'Minimal' },
]

const shadow = { y: 4, blur: 14, color: '#0000004d' } as const

const STYLES: Record<ChatStyle, ThemeStyle | undefined> = {
  bubbles: {
    UserMessage: { backgroundColor: 'surface-2', radius: [20, 20, 6, 20], paddingX: 16, paddingY: 12, shadow },
    AssistantMessage: { backgroundColor: 'surface-1', radius: [6, 20, 20, 20], paddingX: 18, paddingY: 14, shadow },
    ToolUse: { backgroundColor: 'surface-1', radius: 12, paddingX: 10 },
  },
  cards: {
    UserMessage: { backgroundColor: 'surface-2', radius: 4, padding: 14, shadow },
    AssistantMessage: { backgroundColor: 'surface-1', radius: 4, padding: 18, shadow },
    ToolUse: { backgroundColor: 'surface-1', radius: 4, paddingX: 10 },
  },
  minimal: undefined,
}

type Settings = { isOn: boolean; scene: string; chat: ChatStyle; isCompactTools: boolean }

const readSettings = async ($: EngineInterface): Promise<Settings> => {
  const isOn = (await $.store.get('on')) === true
  const scene = String((await $.store.get('scene')) ?? '')
  const chat = String((await $.store.get('chat')) ?? '')
  return {
    isOn,
    isCompactTools: (await $.store.get('compactTools')) === true,
    scene: SCENES.some(s => s.id === scene) ? scene : 'sunset',
    chat: CHAT_STYLES.some(c => c.id === chat) ? (chat as ChatStyle) : 'bubbles',
  }
}

const lookFor = (s: Settings): ThemeSetArgs => {
  const style = STYLES[s.chat]
  const backdrop = { scene: s.scene, glass: { blur: 18, opacity: 0.55 } }
  return style === undefined ? { backdrop } : { backdrop, style }
}

// Draws the stored settings: the layout when on, Claude's own look when off.
const apply = async ($: EngineInterface): Promise<void> => {
  const s = await readSettings($)
  if (!s.isOn) {
    await $.theme.clear()
    $.ui.status(undefined)
    return
  }
  try {
    const set = await $.theme.set(lookFor(s))
    $.ui.status(set.isDrawn ? undefined : `Layout: ${set.reason}`)
  } catch (error) {
    // An app build that takes no `style` still gets the wallpaper.
    $.ui.log(String(error))
    await $.theme.set({ backdrop: lookFor(s).backdrop })
  }
}

const turnOn = async ($: EngineInterface) => {
  await $.store.set('on', true)
  await apply($)
  await $.ui.open({ id: PANEL, title: PANEL_TITLE })
}

const turnOff = async ($: EngineInterface) => {
  await $.store.set('on', false)
  await apply($)
  await $.ui.close({ id: PANEL })
}

const choose = async ($: EngineInterface, key: 'scene' | 'chat', value: string) => {
  await $.store.set(key, value)
  await apply($)
}

const nextScene = async ($: EngineInterface) => {
  const { scene } = await readSettings($)
  const at = SCENES.findIndex(s => s.id === scene)
  await choose($, 'scene', SCENES[(at + 1) % SCENES.length]!.id)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'layout',
      description: 'Turn your custom layout on or off',
      argumentHint: '[on|off]',
    })
    // Only draw when on, so a session with the layout off keeps any other look.
    if ((await readSettings($)).isOn) {
      await apply($)
    }
    return next(e)
  })

  on('command.run', { command: 'layout' }, async ($, e) => {
    const word = e.args.trim().toLowerCase()
    const { isOn } = await readSettings($)

    if (word === 'on' || (word === '' && !isOn)) {
      await turnOn($)
      return { text: 'Layout on. Use the Layout panel or the bar above the message box to change it, and /layout off to go back to normal.' }
    }
    if (word === 'off' || word === '') {
      await turnOff($)
      return { text: 'Layout off. Claude is back to its normal look.' }
    }
    return { text: 'Usage: /layout on, /layout off, or /layout to flip it.' }
  })

  // The control bar above the message box, while the layout is on.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const s = await readSettings($)
    if (!s.isOn || e.props.hasSurvey) {
      return next(e)
    }
    const { Box, Button, Text } = $.ui.resolve(e)
    const scene = SCENES.find(x => x.id === s.scene)
    return (
      <Box gap={1}>
        <Text dimColor>Layout: {scene?.name ?? s.scene}</Text>
        <Button key="next" label="Next wallpaper" onPress={() => nextScene($)} />
        <Button key="panel" label="Panel" onPress={() => $.ui.open({ id: PANEL, title: PANEL_TITLE })} />
        <Button key="off" label="Off" onPress={() => turnOff($)} />
      </Box>
    )
  })

  // The control panel beside the chat.
  on('ui.render', { component: 'Pane', requestId: PANEL }, async ($, e) => {
    const { Box, Button, Text } = $.ui.resolve(e)
    const s = await readSettings($)

    if (!s.isOn) {
      return (
        <Box flexDirection="column" gap={1}>
          <Text>Your layout is off. Claude looks as normal.</Text>
          <Button key="on" label="Turn layout on" onPress={() => turnOn($)} />
        </Box>
      )
    }

    return (
      <Box flexDirection="column" gap={1}>
        <Box gap={1}>
          <Text bold>Layout is on</Text>
          <Button key="off" label="Turn off" onPress={() => turnOff($)} />
        </Box>
        <Text bold>Wallpaper</Text>
        <Box flexDirection="column">
          {SCENES.map(x => (
            <Button
              key={`scene-${x.id}`}
              label={`${x.id === s.scene ? '● ' : '○ '}${x.name}`}
              onPress={() => choose($, 'scene', x.id)}
            />
          ))}
        </Box>
        <Text bold>Hide clutter</Text>
        <Button
          key="compact-tools"
          label={`${s.isCompactTools ? '☑ ' : '☐ '}Compact tool calls (one quiet line each)`}
          onPress={() => $.store.set('compactTools', !s.isCompactTools)}
        />
        <Text bold>Chat style</Text>
        <Box flexDirection="column">
          {CHAT_STYLES.map(c => (
            <Button
              key={`chat-${c.id}`}
              label={`${c.id === s.chat ? '● ' : '○ '}${c.name}`}
              onPress={() => choose($, 'chat', c.id)}
            />
          ))}
        </Box>
      </Box>
    )
  })

  // Compact tool calls: each call's row becomes one dim line with its name.
  on('ui.render', { component: 'ToolUse' }, async ($, e, next) => {
    const s = await readSettings($)
    if (!s.isOn || !s.isCompactTools) {
      return next(e)
    }
    const { Text } = $.ui.resolve(e)
    const mark = e.props.isRunning ? '…' : e.props.isErrored ? '✕' : '✓'
    return <Text dimColor>{mark} {e.props.tool}</Text>
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const scene = SCENES.find(s => s.id === e.props.scene)
    if (scene === undefined) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    return <Svg source={scene.svg} alt={scene.alt} isInteractive />
  })
}
