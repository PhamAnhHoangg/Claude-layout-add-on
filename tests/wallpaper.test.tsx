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
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.status', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  return { sets, calls, store }
}

const run = (args: string) =>
  ({ command: 'layout', args, origin: { kind: 'composer' }, presentation: {} }) as never

test('starts off, On sets the wallpaper and bubbles, Off clears it', async ($, on) => {
  const { sets, calls } = engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(sets.length).toBe(0)

  await $.command.run(run('on'))
  const look = JSON.stringify(sets.at(-1))
  expect(look).toContain('"scene":"favorite"')
  expect(look).toContain('UserMessage')

  await $.command.run(run('off'))
  expect(calls).toContain('clear')
})

test('the panel holds only On and Off', async ($, on) => {
  engine(on)
  const ui = await $.ui.mount({
    plugin: 'wallpaper', component: 'Pane', requestId: 'layout', surface: 'desktop',
    props: { title: 'Layout', isFocused: false, bodyColumns: 40, placement: 'dock', scroll: { offset: 0, bodyRows: 20 }, view: {} },
  } as never)
  expect(await ui.find({ type: 'Button', key: 'on' })).toBeTruthy()
  expect(await ui.find({ type: 'Button', key: 'off' })).toBeTruthy()
  await ui.unmount()
})

test('draws the wallpaper on desktop', async $ => {
  const ui = await $.ui.mount({
    plugin: 'wallpaper', component: 'Backdrop', requestId: 'b', surface: 'desktop',
    props: { scene: 'favorite' },
  } as never)
  expect(await ui.find({ type: 'Svg' })).toBeTruthy()
  await ui.unmount()
})
