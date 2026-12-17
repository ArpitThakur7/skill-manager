export type ProjectSkill = { name: string; use: string }
export type Info = {
  project: string
  skills: ProjectSkill[]
  // builtin: built-in, organisation, synced and MCP skills, which only the engine sees.
  // listed: how many fit the skill list Claude reads; absent when the engine didn't say.
  counts: { total: number; user: number; plugin: number; project: number; builtin: number; listed?: number }
}

declare module 'claude-code' {
  interface PluginState {
    'skill-manager': { info: Shaped<Info | null>; used: Shaped<string[]> }
  }
}
