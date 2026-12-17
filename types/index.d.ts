export type ProjectSkill = { name: string; use: string }
export type Info = {
  project: string
  skills: ProjectSkill[]
  counts: { total: number; user: number; plugin: number; project: number }
}

declare module 'claude-code' {
  interface PluginState {
    'skill-manager': { info: Shaped<Info | null>; used: Shaped<string[]> }
  }
}
