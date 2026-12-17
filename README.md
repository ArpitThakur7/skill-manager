<p align="center">
  <img src="assets/orb.png" width="120" alt="A pixel-art arcane orb">
</p>

<h1 align="center">skill-manager</h1>

<p align="center">
  Picks the right Claude Code skills for each project, finds the ones you're missing, and shows it all in a small side pane.
</p>

---

Once you have a few dozen skills installed, Claude Code gets worse at choosing between them. It reads every skill's description to decide which one to use, and with a long list it shortens those descriptions, so the right skill gets skipped.

`skill-manager` fixes that one project at a time. Run it once in a project. It reads the project, suggests the skills that fit, and, once you agree, writes them into the project's `CLAUDE.md`. Every later session in that project starts by reading that file, so Claude uses the right skills without being asked. It hides nothing: every skill stays available everywhere.

## What you get

**The `/skill-manager:suggest` command**

1. Reads the project: `package.json`, `requirements.txt`, framework configs, the README.
2. Lists every skill you have: personal skills, skills from enabled plugins, and the project's own.
3. Suggests up to 8 that fit, each with a reason tied to the project, and names the gaps.
4. When you say yes, saves them to a `## Skills for this project` section in `CLAUDE.md`. If you run it again later, it replaces that section and nothing else.
5. Optionally searches [skills.sh](https://skills.sh) and GitHub for the gaps. You see stars, licence and last update for each match. Nothing is installed until you pick one, and Claude reads the skill's scripts and tells you what they do first.

**The Skills pane**

A side pane that opens with each session:

```
 (orb)  Skill manager
        my-shop
        95 skills · 36 yours · 45 plugins · 14 built-in
        12 don't fit in Claude's skill list

 This project
 ● gsap-scrolltrigger  any scroll-linked animation
 ○ lenis               smooth scroll setup
 ○ react-bits          animated UI components

 Used this session
 brainstorming · frontend-design

 [Suggest skills]  [Find online]  [Refresh]
```

- The counts come from Claude Code's own skill listing, so built-in and organisation skills are counted too. The violet line shows how many skills don't fit in the list Claude reads, which is the problem this tool exists to work around.
- ● means that project skill has been used this session, ○ means not yet.
- "Used this session" lists every skill that loaded, whether you typed it or Claude picked it.
- Buttons have hotkeys while the pane has focus: `s` suggest, `f` find online, `r` refresh.
- The pane redraws by itself when `CLAUDE.md` changes. If you close it, type `/skill-dashboard` to get it back.

## Install

In Claude Code:

```
/plugin marketplace add ArpitThakur7/skill-manager
/plugin install skill-manager@skill-manager
```

Then start a new session. The Skills pane opens on its own. Run the command in any project:

```
/skill-manager:suggest
/skill-manager:suggest adding a checkout page
```

Text after the command tells it what you're about to work on, and that counts most when it picks skills.

### Requirements

- A Claude Code version that supports mods (plugin hooks modules). Built and tested in the Claude desktop app. The command works anywhere Claude Code runs. Where the pane can't show the orb picture, it shows the rest of the pane without it.
- Node.js 18 or newer, for the script that lists your skills.
- For the online search (optional): `npx`, which comes with Node, and the [GitHub CLI](https://cli.github.com) (`gh`), signed in.

## Rules it follows

- It never hides, unlinks or deletes a skill.
- It changes nothing (no `CLAUDE.md` edit, download or install) without your OK in that conversation.
- It only starts when you type the command. Claude doesn't run it on its own.
- From skills.sh it uses only `find`, never `skills add`, so nothing gets installed before it has been read.
- New skills go to `~/.claude/skills/<name>`. If your own `CLAUDE.md` says skills belong somewhere else (a library folder, a link script), it follows that instead.

## How it works

```
skills/suggest/SKILL.md              the steps Claude follows
skills/suggest/list-skills.mjs       prints "name [source] - description" for every skill
hooks/register.tsx                   the Skills pane (a Claude Code mod)
hooks/parse.ts                       reads the CLAUDE.md section and the skill list
assets/orb.png                       the pane's header art
```

`list-skills.mjs` reads `~/.claude/skills`, the enabled plugins from `~/.claude/settings.json` and `~/.claude/plugins/installed_plugins.json`, and the project's `.claude/skills`. It respects `CLAUDE_CONFIG_DIR`. Plugin skills are read from each plugin's `skills/` and `commands/` folders.

The pane takes its counts from Claude Code (`$.session.usage({ breakdown: 'summary' })`, worked out locally with no request sent) and falls back to `list-skills.mjs` where that isn't available. It keeps two values per session: the project's skills and counts, and the skills used so far. It doesn't call the network.

## Development

```
node --test skills/suggest/list-skills.test.mjs   # the skill list parser
claude plugin test .                               # the pane's parsers
claude plugin validate .
```

To try changes without installing, start Claude Code with `claude --plugin-dir <this folder>`.

## Credits

The orb is one frame of the `arcane/arcane-orb` effect from [PixelFX](https://github.com/patch-gg/pixelfx) (MIT), cropped and scaled up 4× with nearest-neighbour so it stays crisp. The idea of a per-project skill set comes from tools like Quartermaster and skillkit; this one keeps every skill visible and only suggests.

## License

[MIT](LICENSE)
