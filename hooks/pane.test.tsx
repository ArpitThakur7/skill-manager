import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'skill-manager',
  component: 'Pane',
  requestId: 'skill-dashboard',
  surface: 'desktop',
  props: {
    title: 'Skills',
    isFocused: false,
    bodyColumns: 36,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 30 },
    view: {},
  },
} as const

test('used skills show without their plugin prefix', async ($, on) => {
  on('skill.prompt', (_, e) => ({ text: e.text }))
  await $.skill.prompt({ skill: 'anthropic-skills:computer-use', text: '' })

  const ui = await $.ui.mount(PANE)
  expect((await ui.find({ type: 'Text', text: /^computer-use$/ }))?.text).toBe('computer-use')
  expect(await ui.find({ type: 'Text', text: /anthropic-skills:/ })).toBeUndefined()
  expect((await ui.find({ type: 'Button', key: 'suggest' }))?.props.label).toBe('Suggest')
  await ui.unmount()
})
