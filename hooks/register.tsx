import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { SCENES } from './scenes'

const DEFAULT = 'sunset'
const VEILS: Record<string, number> = { light: 0.35, medium: 0.55, strong: 0.75 }

const HELP = [
  'Usage: /wallpaper <name> | list | off | veil light|medium|strong',
  ...SCENES.map(s => `  ${s.id}: ${s.name}`),
].join('\n')

const look = (scene: string, veil: number): ThemeSetArgs => ({
  backdrop: { scene, glass: { blur: 18, opacity: veil } },
})

// Sets the stored wallpaper (or the default) and says why when nothing draws.
const apply = async ($: EngineInterface): Promise<string> => {
  const stored = await $.store.get('scene')
  const scene = typeof stored === 'string' && SCENES.some(s => s.id === stored) ? stored : DEFAULT
  const veilName = await $.store.get('veil')
  const veil = (typeof veilName === 'string' ? VEILS[veilName] : undefined) ?? 0.55
  const set = await $.theme.set(look(scene, veil))
  $.ui.status(set.isDrawn ? undefined : `Wallpaper: ${set.reason}`)
  return scene
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'wallpaper',
      description: 'Change the wallpaper behind Claude (sunset, ocean, aurora, sakura, list, off, veil)',
      argumentHint: '<name|list|off|veil light|medium|strong>',
    })
    if ((await $.store.get('off')) !== true) {
      await apply($)
    }
    return next(e)
  })

  on('command.run', { command: 'wallpaper' }, async ($, e) => {
    const [word = '', arg = ''] = e.args.trim().toLowerCase().split(/\s+/)

    if (word === '' || word === 'list' || word === 'help') {
      return { text: HELP }
    }
    if (word === 'off') {
      await $.store.set('off', true)
      await $.theme.clear()
      return { text: 'Wallpaper off. Type /wallpaper <name> to bring it back.' }
    }
    if (word === 'veil') {
      if (VEILS[arg] === undefined) {
        return { text: 'Veil is light, medium or strong.' }
      }
      await $.store.set('veil', arg)
      await $.store.set('off', false)
      await apply($)
      return { text: `Veil set to ${arg}.` }
    }
    const scene = SCENES.find(s => s.id === word)
    if (scene === undefined) {
      return { text: `No wallpaper called "${word}".\n${HELP}` }
    }
    await $.store.set('scene', scene.id)
    await $.store.set('off', false)
    await apply($)
    return { text: `Wallpaper: ${scene.name}.` }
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
