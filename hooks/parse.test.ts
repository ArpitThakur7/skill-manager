import { expect, test } from 'claude-code/testing'

import { countListing, countSources, projectSkills } from './parse'

test('reads only the skills section of CLAUDE.md', async () => {
  const md = '# App\r\n\r\n## Skills for this project\r\nUse these skills (chosen 2026-12-17):\r\n- gsap-scrolltrigger: any scroll-linked animation\r\n- `lenis` - smooth scroll\r\n\r\n## Notes\r\n- not-a-skill: ignore me\r\n'
  expect(projectSkills(md)).toEqual([
    { name: 'gsap-scrolltrigger', use: 'any scroll-linked animation' },
    { name: 'lenis', use: 'smooth scroll' },
  ])
  expect(projectSkills('# no section')).toEqual([])
})

test('counts skills by source', async () => {
  const listing = 'gsap-core [user] - GSAP\negm [plugin:egm] - EGM\nrecall [plugin:session-memory] - memory\nlocal [project] - x\n\n4 skills\n'
  expect(countSources(listing)).toEqual({ total: 4, user: 1, plugin: 2, project: 1, builtin: 0 })
  expect(countSources('')).toEqual({ total: 0, user: 0, plugin: 0, project: 0, builtin: 0 })
})

test('counts the engine listing, built-in skills included', async () => {
  const skill = (name: string, source: string) => ({ name, source, tokens: 10 })
  const listing = {
    totalSkills: 5, includedSkills: 3, tokens: 50,
    skillFrontmatter: [skill('a', 'userSettings'), skill('b', 'plugin'), skill('c', 'built-in'), skill('d', 'policySettings'), skill('e', 'projectSettings')],
  }
  expect(countListing(listing)).toEqual({ total: 5, user: 1, plugin: 1, project: 1, builtin: 2, listed: 3 })
})
