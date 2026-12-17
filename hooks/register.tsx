import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Info } from '../types'
import { countListing, countSources, projectSkills } from './parse'

const PANE = 'skill-dashboard'
const TITLE = 'Skills'
const VIOLET = '#b48cff'

const info = atom({ plugin: 'skill-manager', key: 'info' } as const, null, { shape: 'info-2' })
const used = atom({ plugin: 'skill-manager', key: 'used' } as const, [], { shape: 'used-1' })

let orbPng: string | undefined
async function orb($: EngineInterface) {
  orbPng ??= await $.fs.read(`${$.plugin.root}/assets/orb.png`, { as: 'bytes' }).then(r => r.base64).catch(() => '')
  return orbPng
}

async function refresh($: EngineInterface) {
  const root = await $.session.root().catch(() => '')
  const md = root ? await $.fs.read(`${root}/CLAUDE.md`).catch(() => '') : ''
  const next: Info = {
    project: root.replace(/[\\/]+$/, '').split(/[\\/]/).pop() ?? '',
    skills: projectSkills(md),
    counts: await counts($, root),
  }
  await update($, info, () => next)
}

// The engine's own listing sees built-in and organisation skills too; the script is the fallback.
async function counts($: EngineInterface, root: string): Promise<Info['counts']> {
  const usage = await $.session.usage({ breakdown: 'summary' }).catch(() => undefined)
  const listing = usage?.context.breakdown?.skills
  if (listing) return countListing(listing)
  const listed = await $.process.run(['node', `${$.plugin.root}/skills/suggest/list-skills.mjs`, root]).catch(() => undefined)
  return countSources(listed?.exitCode === 0 ? listed.stdout : '')
}

const open = ($: EngineInterface) => $.ui.open({ id: PANE, title: TITLE })

// Installed as a plugin the skill is /skill-manager:suggest; copied by hand it may be /suggest or /skill-manager.
async function runSkill($: EngineInterface, args: string) {
  const names = (await $.command.list()).map(c => c.name)
  const command = ['skill-manager:suggest', 'skill-manager', 'suggest'].find(n => names.includes(n))
  if (command) await $.command.run({ command, args })
  else $.ui.toast('The skill-manager skill is not installed.')
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'skill-dashboard', description: 'Open the skills dashboard pane' })
    void refresh($)
    void open($)
    return next(e)
  })

  on('command.run', { command: 'skill-dashboard' }, async $ => {
    await open($)
    void refresh($)
    return { text: 'Skills dashboard opened.' }
  })

  // Every skill that loads, typed as /name or picked by Claude.
  on('skill.prompt', async ($, e, next) => {
    await update($, used, list => (list.includes(e.skill) ? list : [...list, e.skill]))
    return next(e)
  })

  // /skill-manager writes the project's CLAUDE.md: redraw once it has.
  on('tool.call', async ($, e, next) => {
    const result = await next(e)
    // Never let a failed redraw break the tool call itself.
    if ((e.tool === 'Write' || e.tool === 'Edit') && /CLAUDE\.md$/i.test(e.file_path)) void refresh($).catch(() => undefined)
    return result
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button, Image } = $.ui.resolve(e)
    const now = await read($, info)
    const usedNow = await read($, used)
    const png = await orb($)
    const run = (args: string) => void runSkill($, args).catch(() => undefined)

    const picked = now?.skills ?? []
    const others = usedNow.filter(s => !picked.some(p => p.name === s))

    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="row" gap={1} alignItems="center">
          {png && <Image source={{ png }} columns={8} rows={4} alt=" " />}
          <Box flexDirection="column">
            <Text weight="bold" color={VIOLET}>Skill manager</Text>
            <Text dimColor>{now?.project || 'no project'}</Text>
            {now && (
              <Text dimColor size="footnote">
                {now.counts.total} skills · {now.counts.user} yours · {now.counts.plugin} plugins
                {now.counts.builtin > 0 ? ` · ${now.counts.builtin} built-in` : ''}
              </Text>
            )}
            {now?.counts.listed !== undefined && now.counts.listed < now.counts.total && (
              <Text size="footnote" color={VIOLET}>
                {now.counts.total - now.counts.listed} don't fit in Claude's skill list
              </Text>
            )}
          </Box>
        </Box>

        <Box flexDirection="column">
          <Text weight="semibold">This project</Text>
          {now === null && <Text dimColor>Loading…</Text>}
          {now !== null && picked.length === 0 && (
            <Text dimColor>No skills picked yet. Press Suggest skills.</Text>
          )}
          {picked.map(s => {
            const isUsed = usedNow.includes(s.name)
            return (
              <Text>
                <Text color={isUsed ? VIOLET : undefined}>{isUsed ? '●' : '○'} {s.name}</Text>
                <Text dimColor> {s.use}</Text>
              </Text>
            )
          })}
        </Box>

        <Box flexDirection="column">
          <Text weight="semibold">Used this session</Text>
          {usedNow.length === 0 && <Text dimColor>None yet.</Text>}
          {others.length > 0 && <Text dimColor>{others.join(' · ')}</Text>}
          {usedNow.length > 0 && others.length === 0 && <Text dimColor>Only this project's skills.</Text>}
        </Box>

        <Box flexDirection="row" gap={1} flexWrap="wrap">
          <Button key="suggest" label="Suggest skills" variant="primary" hotkey="s" onPress={() => run('')} />
          <Button key="online" label="Find online" hotkey="f" onPress={() => run('then search online for skills this project is missing')} />
          <Button key="refresh" label="Refresh" hotkey="r" onPress={() => void refresh($)} />
        </Box>
      </Box>
    )
  })
}
