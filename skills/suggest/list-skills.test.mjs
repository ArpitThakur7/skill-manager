import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFrontmatter } from './list-skills.mjs';

test('inline description', () => {
  assert.deepEqual(parseFrontmatter('---\nname: a\ndescription: Does A.\nlicense: MIT\n---\nbody'),
    { name: 'a', description: 'Does A.' });
});

test('quoted description', () => {
  assert.deepEqual(parseFrontmatter('---\nname: "b"\ndescription: "Use when: b, c."\n---\n'),
    { name: 'b', description: 'Use when: b, c.' });
});

test('folded description over several lines', () => {
  assert.deepEqual(parseFrontmatter('---\nname: c\ndescription: >\n  First line\n  second line.\nlicense: MIT\n---\n'),
    { name: 'c', description: 'First line second line.' });
});

test('missing description and CRLF line endings', () => {
  assert.deepEqual(parseFrontmatter('---\r\nname: d\r\n---\r\n'), { name: 'd' });
});

test('no frontmatter', () => {
  assert.deepEqual(parseFrontmatter('# just a heading'), {});
});
