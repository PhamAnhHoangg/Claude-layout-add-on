import { expect, test } from 'claude-code/testing'

test('starts on the default wallpaper and switches with /wallpaper', async ($, on) => {
  const sets: unknown[] = []
  const store = new Map<string, unknown>()
  on('command.register', () => ({ value: { command: 'wallpaper' } }))
  on('store.get', (_, e) => ({ value: store.get(e.key) }))
  on('store.set', (_, e) => { store.set(e.key, e.value); return { value: undefined } })
  on('theme.set', (_, e) => { sets.push(e); return { value: { isDrawn: true, requestId: 't' } } })
  on('ui.status', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(JSON.stringify(sets[0])).toContain('"scene":"sunset"')

  const ran = await $.command.run({ command: 'wallpaper', args: 'ocean' })
  expect(JSON.stringify(ran)).toContain('Moonlit ocean')
  expect(JSON.stringify(sets.at(-1))).toContain('"scene":"ocean"')
})

test('draws the chosen scene on desktop', async $ => {
  const ui = await $.ui.mount({
    plugin: 'wallpaper', component: 'Backdrop', requestId: 'b', surface: 'desktop',
    props: { scene: 'aurora' },
  } as never)
  const svg = await ui.find({ type: 'Svg' })
  expect(svg).toBeTruthy()
  await ui.unmount()
})
