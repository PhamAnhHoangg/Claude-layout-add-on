import { expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'

const engine = (on: Parameters<TestBody>[1]) => {
  const sets: unknown[] = []
  const calls: string[] = []
  const store = new Map<string, unknown>()
  on('tool.register', () => ({ value: { tool: 'mcp__wallpaper__layout' } }))
  on('store.get', (_, e) => ({ value: store.get(e.key) }))
  on('store.set', (_, e) => { store.set(e.key, e.value); return { value: undefined } })
  on('theme.set', (_, e) => { sets.push(e); return { value: { isDrawn: true, requestId: 't' } } })
  on('theme.clear', () => { calls.push('clear'); return { value: { isDrawn: false, reason: 'cleared' } } })
  on('ui.status', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  return { sets, calls, store }
}

test('starts off; the tool turns the layout on and off', async ($, on) => {
  const { sets, calls } = engine(on)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(sets.length).toBe(0)

  const turnedOn = await $.tool.run({ tool: 'mcp__wallpaper__layout', mode: 'on' } as never)
  expect(JSON.stringify(turnedOn)).toContain('Layout on (drawn)')
  const look = JSON.stringify(sets.at(-1))
  expect(look).toContain('"scene":"favorite"')
  expect(look).toContain('UserMessage')

  await $.tool.run({ tool: 'mcp__wallpaper__layout', mode: 'off' } as never)
  expect(calls).toContain('clear')
})

test('draws the wallpaper on desktop', async $ => {
  const ui = await $.ui.mount({
    plugin: 'wallpaper', component: 'Backdrop', requestId: 'b', surface: 'desktop',
    props: { scene: 'favorite' },
  } as never)
  expect(await ui.find({ type: 'Svg' })).toBeTruthy()
  await ui.unmount()
})
