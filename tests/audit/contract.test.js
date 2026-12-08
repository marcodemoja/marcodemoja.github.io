// The service's contract (flowchart-generator, contract/page-shared.json, copied here): the texts the
// page shares with the report, the role colours and the check shares. These tests fail when the page and
// the service drift apart. After the service changes the file, copy the new one here and fix what fails.
// Run from the repository root: node --test tests/audit/*.js
'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const AUDIT = path.resolve(__dirname, '../../assets/audit');
const CONTRACT = JSON.parse(fs.readFileSync(path.join(__dirname, 'page-shared.json'), 'utf8'));

function pageStrings(lang) {
  const window = {};
  new Function('window', fs.readFileSync(path.join(AUDIT, `strings.${lang}.js`), 'utf8'))(window);
  return window.AUDIT_STRINGS;
}

for (const lang of ['it', 'en']) {
  test(`${lang}: the texts shared with the report are the service's`, () => {
    const page = pageStrings(lang);
    const want = CONTRACT.strings[lang];
    const different = Object.keys(want).filter((k) => page[k] !== want[k]);
    assert.deepEqual(different, [], `edit assets/audit/strings.${lang}.js to match the service`);
  });
}

test('both page languages have the same keys', () => {
  const it = Object.keys(pageStrings('it')).sort();
  const en = Object.keys(pageStrings('en')).sort();
  assert.deepEqual(it, en);
});

test('the check shares in the scene are the service\'s', () => {
  const js = fs.readFileSync(path.join(AUDIT, 'layout.js'), 'utf8');
  const block = /CHECK_SHARE = \{([^}]*)\}/.exec(js)[1];
  const page = {};
  for (const [, k, v] of block.matchAll(/(\w+):\s*([\d.]+)/g)) page[k] = Number(v);
  assert.deepEqual(page, CONTRACT.check_shares);
});

test('the role colours in the scene, the still map and the base style are the service\'s', () => {
  const { verify, ...roles } = CONTRACT.colours;
  const scene = fs.readFileSync(path.join(AUDIT, 'scene.js'), 'utf8');
  for (const [role, hex] of Object.entries(roles)) assert.ok(scene.includes(`${role}: 0x${hex.slice(1)}`), role);
  assert.ok(scene.includes(`verify: 0x${verify.slice(1)}`), 'verify');
  const flow = fs.readFileSync(path.join(AUDIT, 'flow.js'), 'utf8');
  for (const [role, hex] of Object.entries(roles)) assert.ok(flow.includes(`${role}: '${hex}'`), role);
  const css = fs.readFileSync(path.join(AUDIT, 'audit.css'), 'utf8');
  for (const [v, role] of [['--sw', 'rules'], ['--ai', 'ai'], ['--pe', 'person']]) assert.ok(css.includes(`${v}:${roles[role]}`), v);
});
