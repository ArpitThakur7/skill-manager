import { expect, test } from 'claude-code/testing'

import { countSources, projectSkills } from './parse'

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
  expect(countSources(listing)).toEqual({ total: 4, user: 1, plugin: 2, project: 1 })
  expect(countSources('')).toEqual({ total: 0, user: 0, plugin: 0, project: 0 })
})
