import type { Info, ProjectSkill } from '../types'

// The "## Skills for this project" section /skill-manager writes: "- name: when to use it" lines.
export function projectSkills(claudeMd: string): ProjectSkill[] {
  const lines = claudeMd.replace(/\r\n/g, '\n').split('\n')
  const start = lines.findIndex(l => l.trim() === '## Skills for this project')
  if (start < 0) return []
  const out: ProjectSkill[] = []
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith('## ')) break
    const m = line.match(/^\s*[-*]\s+`?([\w:.-]+)`?\s*[:—-]\s*(.*)$/)
    if (m) out.push({ name: m[1] ?? '', use: (m[2] ?? '').trim() })
  }
  return out
}

// list-skills.mjs prints "name [source] - description" per skill.
export function countSources(listing: string): Info['counts'] {
  const counts = { total: 0, user: 0, plugin: 0, project: 0 }
  for (const m of listing.matchAll(/^\S+ \[(user|plugin:[^\]]+|project)\]/gm)) {
    counts.total++
    const kind = m[1]?.startsWith('plugin:') ? 'plugin' : (m[1] as 'user' | 'project')
    counts[kind]++
  }
  return counts
}
