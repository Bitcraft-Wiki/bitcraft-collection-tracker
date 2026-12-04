'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const OFFICIAL = 'https://github.com/clockworklabs/BitCraftPublic';
const LOCATOR = path.join(__dirname, 'acquisition-sources.json');
const SHA = /^[a-f0-9]{40}$/u;
const IDS = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;

function sha(s) { return typeof s === 'string' && s.length === 40 && SHA.test(s); }
function exactKeys(o, keys) {
  return o !== null && typeof o === 'object' && !Array.isArray(o) &&
    JSON.stringify(Object.keys(o).sort()) === JSON.stringify([...keys].sort());
}
function validate(view) {
  assert.ok(exactKeys(view, ['version','usage','upstream','entries']) &&
    view.version === 1 && view.usage === 'source_reference_only', 'Invalid reference-only catalogue');
  assert.ok(exactKeys(view.upstream, ['repository','commit']) &&
    view.upstream.repository === OFFICIAL && sha(view.upstream.commit), 'Unpinned official revision');
  assert.ok(Array.isArray(view.entries) && view.entries.length > 0, 'No acquisition references');
  const ids = [], paths = new Set();
  for (const e of view.entries) {
    assert.ok(exactKeys(e, ['id','path','blob','kind','facet']) &&
      typeof e.id === 'string' && IDS.test(e.id) && sha(e.blob) &&
      e.kind === 'client_code' && e.facet === 'acquisition', 'Not an acquisition code reference');
    assert.ok(typeof e.path === 'string' &&
      /^Assets\/_Project\/Scripts\/StaticDataSOs\/Tables\/[A-Za-z0-9_]+\/[A-Za-z0-9_]+\.cs$/u.test(e.path),
      'Invalid acquisition reference path');
    assert.ok(!paths.has(e.path), 'Duplicate source path');
    paths.add(e.path);
    ids.push(e.id);
  }
  assert.deepEqual(ids, [...new Set(ids)].sort(), 'Duplicate or non-canonical reference IDs');
  return view;
}
function list(view) {
  validate(view);
  return view.entries.map(e => ({
    ...e, url: OFFICIAL + '/blob/' + view.upstream.commit + '/' + e.path,
  }));
}
function verifyProjection(view, manifest) {
  validate(view);
  assert.ok(manifest.schema_version === 1 && Array.isArray(manifest.entries), 'Unsupported source catalogue');
  assert.deepEqual(view.upstream, manifest.upstream, 'Different official revision');
  const rows = manifest.entries
    .filter(e => e.facet === 'acquisition' && Array.isArray(e.consumers) && e.consumers.includes('tracker'))
    .map(({id,path,blob,kind,facet}) => ({id,path,blob,kind,facet}));
  assert.deepEqual(view.entries, rows, 'Tracker acquisition projection differs from source catalogue');
  return rows.length;
}
function main() {
  const view = JSON.parse(fs.readFileSync(LOCATOR, 'utf8'));
  const [command, file, ...rest] = process.argv.slice(2);
  if (command === 'list' && !file) console.log(JSON.stringify(list(view), null, 2));
  else if (command === 'verify' && file && rest.length === 0)
    console.log(JSON.stringify({references:verifyProjection(view, JSON.parse(fs.readFileSync(file, 'utf8')))}));
  else throw Error('Usage: node provenance/acquisition-sources.cjs list | verify <sources.json>');
}

if (require.main === module) {
  try { main(); }
  catch (error) { console.error(error.message); process.exitCode = 2; }
}
module.exports = { validate, list, verifyProjection };
