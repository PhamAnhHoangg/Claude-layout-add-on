import { expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'

const engine = (on: Parameters<TestBody>[1]) => {
  const sets: unknown[] = []
  const calls: string[] = []
  const store = new Map<string, unknown>()
  on('command.register', () => ({ value: { command: 'layout' } }))
  on('store.get', (_, e) => ({ value: store.get(e.key) }))
  on('store.set', (_, e) => { store.set(e.key, e.value); return { value: undefined } })
  on('theme.set', (_, e) => { sets.push(e); return { value: { isDrawn: true, requestId: 't' } } })
  on('theme.clear', () => { calls.push('clear'); return { value: { isDrawn: false, reason: 'cleared' } } })
  on('ui.open', () => { calls.push('open'); return { value: { isPlaced: true } } })
  on('ui.close', () => { calls.push('close'); return { value: undefined } })
  on('ui.status', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  return { sets, calls, store }
}

const run = (args: string) =>
  ({ command: 'layout', args, origin: { kind: 'composer' }, presentation: {} }) as never

test('layout starts off, turns on with wallpaper and style, and turns off again', async ($, on) => {
  const { sets, calls } = engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(sets.length).toBe(0)

  await $.command.run(run('on'))
  const look = JSON.stringify(sets.at(-1))
  expect(look).toContain('"scene":"sunset"')
  expect(look).toContain('UserMessage')
  expect(calls).toContain('open')

  await $.command.run(run('off'))
  expect(calls).toContain('clear')
  expect(calls).toContain('close')
})

test('the panel lists wallpapers and chat styles while on', async ($, on) => {
  const { store } = engine(on)
  store.set('on', true)
  const ui = await $.ui.mount({
    plugin: 'wallpaper', component: 'Pane', requestId: 'layout-panel', surface: 'desktop',
    props: { title: 'Layout', isFocused: false, bodyColumns: 40, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
  } as never)
  expect(await ui.find({ type: 'Button', key: 'scene-ocean' })).toBeTruthy()
  expect(await ui.find({ type: 'Button', key: 'chat-cards' })).toBeTruthy()
  await ui.unmount()
})

test('draws the chosen scene on desktop', async $ => {
  const ui = await $.ui.mount({
    plugin: 'wallpaper', component: 'Backdrop', requestId: 'b', surface: 'desktop',
    props: { scene: 'aurora' },
  } as never)
  expect(await ui.find({ type: 'Svg' })).toBeTruthy()
  await ui.unmount()
})

test('compact tool calls draw one quiet line', async ($, on) => {
  const { store } = engine(on)
  store.set('on', true)
  store.set('compactTools', true)
  const ui = await $.ui.mount({
    plugin: 'wallpaper', component: 'ToolUse', requestId: 't1', surface: 'desktop',
    props: { tool_use_id: 't1', tool: 'Bash', input: {}, isRunning: false, isErrored: false, isInterrupted: false },
  } as never)
  expect((await ui.find({ type: 'Text', text: /Bash/ }))?.text).toBe('✓ Bash')
  await ui.unmount()
})
