'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const view = require('./acquisition-sources.json');
const { list, validate, verifyProjection } = require('./acquisition-sources.cjs');
const clone = () => structuredClone(view);
function fixture(v) {
  return {schema_version:1, upstream:structuredClone(v.upstream), entries:[
    ...v.entries.map(e => ({...e,consumers:['tracker','wiki']})),
    {id:'other', facet:'acquisition', consumers:['wiki']},
    {id:'display', facet:'display', consumers:['tracker']},
  ]};
}
test('four acquisition evidence routes point to the fixed official revision', () => {
  const rows = list(view);
  assert.deepEqual(rows.map(e => e.id), ['crafting-authoring','loot-authoring','quest-stage-authoring','traveler-trade']);
  assert.ok(rows.every(e => e.url.includes('/blob/'+view.upstream.commit+'/')));
});
test('projection selects only tracker acquisition rows', () => {
  assert.equal(verifyProjection(view, fixture(view)), 4);
});
test('projection rejects missing rows, hash drift and source-revision drift', () => {
  const dirty = [
    m => m.entries.shift(),
    m => {m.entries[0].blob='0'.repeat(40);},
    m => {m.upstream.commit='f'.repeat(40);},
  ];
  for (const mutate of dirty) {
    const m = fixture(view);
    mutate(m);
    assert.throws(() => verifyProjection(view, m), /differs|Different/);
  }
});
test('public view rejects availability claims, payloads and private origin overrides', () => {
  const dirty = [
    v => {v.upstream.repository='https://example.invalid/private';},
    v => {v.entries[0].gameData={};},
    v => {v.entries[0].availability='verified';},
    v => {v.entries[0].path='../somewhere.cs';},
    v => {v.entries[0].kind='restricted_authoring';},
  ];
  for (const mutate of dirty) {
    const v = clone();
    mutate(v);
    assert.throws(() => validate(v));
  }
});
