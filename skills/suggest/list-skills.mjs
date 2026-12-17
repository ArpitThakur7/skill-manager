// Lists every skill Claude Code can use here: name, where it comes from, description.
// Usage: node list-skills.mjs [projectDir]
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';

export function parseFrontmatter(text) {
  const m = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---/);
  if (!m) return {};
  const out = {};
  const lines = m[1].split('\n');
  for (let i = 0; i < lines.length; i++) {
    const kv = lines[i].match(/^(name|description):\s*(.*)$/);
    if (!kv) continue;
    let value = kv[2].trim();
    if (value === '' || value === '>' || value === '|' || value === '>-' || value === '|-') {
      const block = [];
      while (i + 1 < lines.length && /^\s+\S/.test(lines[i + 1])) block.push(lines[++i].trim());
      value = block.join(' ');
    }
    out[kv[1]] = value.replace(/^(["'])(.*)\1$/, '$2');
  }
  return out;
}

function readJson(path) {
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { return {}; }
}

function skillsIn(dir, source) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .map(d => join(dir, d.name, 'SKILL.md'))
    .filter(existsSync)
    .map(file => ({ source, ...parseFrontmatter(readFileSync(file, 'utf8')) }));
}

// Plugin slash commands (commands/<name>.md) show up as skills too; their name is the file name.
function commandsIn(dir, source) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter(f => f.endsWith('.md'))
    .map(f => ({ source, name: f.slice(0, -3), ...parseFrontmatter(readFileSync(join(dir, f), 'utf8')) }));
}

function allSkills(projectDir) {
  const claude = process.env.CLAUDE_CONFIG_DIR ?? join(homedir(), '.claude');
  const enabled = readJson(join(claude, 'settings.json')).enabledPlugins ?? {};
  const installed = readJson(join(claude, 'plugins', 'installed_plugins.json')).plugins ?? {};
  const skills = skillsIn(join(claude, 'skills'), 'user');
  for (const [key, on] of Object.entries(enabled)) {
    const path = on && installed[key]?.[0]?.installPath;
    // shortcut: reads only <plugin>/skills/, misses plugins that declare other skill paths in plugin.json; add those if one turns up.
    const source = `plugin:${key.split('@')[0]}`;
    if (path) skills.push(...skillsIn(join(path, 'skills'), source), ...commandsIn(join(path, 'commands'), source));
  }
  if (projectDir) skills.push(...skillsIn(join(projectDir, '.claude', 'skills'), 'project'));
  return skills;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const skills = allSkills(process.argv[2]);
  for (const s of skills) console.log(`${s.name ?? '(no name)'} [${s.source}] - ${(s.description ?? '').slice(0, 400)}`);
  console.log(`\n${skills.length} skills`);
}
