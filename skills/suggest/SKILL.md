---
name: suggest
description: Suggest which installed skills fit the current project, record the chosen ones in the project's CLAUDE.md, and on request find missing skills online (skills.sh, GitHub) and install the one the user picks.
disable-model-invocation: true
argument-hint: "[optional: what you're about to work on]"
---

# Skill manager

Help the user pick the right skills for the project in the current working directory. Every skill stays available everywhere: never hide, unlink or delete one. Change nothing (no CLAUDE.md edit, no download, no install) without the user's OK in this conversation.

## 1. Read the project

Look at what tells you what this project is and uses: `package.json`, `requirements.txt`, `pyproject.toml`, `Cargo.toml`, `go.mod`, framework config files (`vite.config.*`, `next.config.*`, `tailwind.config.*`, ...), the README, the existing `CLAUDE.md`, and the top-level folder layout. If the user passed text after the command, treat it as what they are about to work on and weigh it most. Don't read source files one by one; a few files are enough. An empty folder is fine: then go by what the user said, and ask one question if they said nothing.

## 2. List the installed skills

Run (the base directory is the one shown when this skill loaded; needs Node 18+):

```
node "<this skill's base directory>/list-skills.mjs" "<project dir>"
```

It prints one line per skill: `name [source] - description`. Sources: `user` (`~/.claude/skills`), `plugin:<name>`, `project` (the project's own `.claude/skills`). Skills in your own available-skills list that this output lacks (built-in or organisation skills) count too.

## 3. Suggest

Pick at most 8 skills that clearly fit this project. Fit means the project uses the library or does the kind of work the skill is for; skip skills that merely could apply anywhere (process skills such as brainstorming or ponytail are already active on their own). Show:

```
Skills for this project
- gsap-scrolltrigger: the landing page has scroll sections (package.json has gsap)
- ...

Gaps (no installed skill covers these)
- Tailwind v4 config: none of your skills covers it
```

Each reason is one line tied to something you saw in the project. List gaps only for real work this project needs. Then ask: save these to CLAUDE.md, and search online for the gaps?

## 4. Write the note (only after the user's OK)

In the project root `CLAUDE.md` (create it if missing), add or replace exactly this section, and touch nothing else in the file:

```
## Skills for this project
Use these skills when the task fits (chosen with /skill-manager on YYYY-MM-DD):
- gsap-scrolltrigger: any scroll-linked animation
- ...
```

If the section exists, replace it from its heading to the next `## ` heading (or the end of the file). Use the skill names exactly as listed, and a "use when" phrase, not the reason from step 3.

## 5. Find missing skills online (only if the user said yes)

For each gap, search with a short keyword:

```
npx --yes skills find <keyword>
gh search repos "<keyword> skill" --sort stars --limit 5 --json fullName,description,stargazersCount,license,updatedAt,url
```

`npx skills` is the skills.sh directory CLI (npm package `skills` by vercel-labs). Set `DISABLE_TELEMETRY=1` when running it. Use only its `find` command, never `skills add`: it installs without reading the files first. If `npx` or `gh` is missing, use the one that works and say which you skipped.

If GitHub returns nothing, retry once with `"<keyword> agent skills"`. skills.sh results show `owner/repo@skill` and install counts; look up the repo on GitHub (`gh repo view owner/repo --json stargazerCount,licenseInfo,pushedAt,url`) for stars and licence. Show 3 to 5 candidates per gap: name, repo URL, stars, licence, last update, one line on what it does. Prefer official or well-starred repos; say so when a repo has no licence. Install nothing until the user picks one.

To install a picked skill:
1. If the user's CLAUDE.md (global or project) says where skills go and how to install them, follow that exactly and skip to step 6.
2. Download it to a temporary folder. For a large repo, sparse-checkout only the skill folder: `git clone --depth 1 --filter=blob:none --sparse <url> "<tmp>"`, then `git -C "<tmp>" sparse-checkout set <path/to/skill>`.
3. Read the SKILL.md and every script in the skill folder. Tell the user in plain words what the scripts do and anything risky (network calls, writes outside the project, installs). Stop if something looks wrong.
4. If it needs plugin agents, hooks or the plugin root variable (CLAUDE_PLUGIN_ROOT), it is a plugin, not a loose skill: give the user its `/plugin marketplace add` and `/plugin install` lines instead of copying files.
5. Otherwise copy the skill folder (the one holding SKILL.md) to `~/.claude/skills/<skill-name>`; refuse if that folder already exists, and say so.
6. Add the skill to this project's `## Skills for this project` section (with the user's OK, as in step 4).
7. Tell the user to start a new session so Claude Code loads it.
