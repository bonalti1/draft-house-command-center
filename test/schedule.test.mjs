import test from 'node:test';
import assert from 'node:assert/strict';
import { itemState, readSchedule } from '../netlify/lib/project.mjs';

const md = `# Roadmap
## 4. Streams
## 8. Order of work
| Week | Stream A (experience) | Stream B (model) |
|---|---|---|
| 1 | V17-a published, V17-b | B-122; record move |
| 6–8 | Gate: whole suite | Phases 4–6 |

## 9. Critical path
## 10. Launch`.split('\n');
const issues = [
  { number: 96, title: 'Milestone V17-a: studio', state: 'open', status: 'review' },
  { number: 50, title: 'B-122 fixed', state: 'closed', status: null },
  { number: 51, title: 'B-1220 other', state: 'open', status: 'in-progress' },
];
const cfg = { start: '2026-12-03', reviewedAt: '2026-12-03T15:47:28Z', milestoneWeeks: { M1: [1, 5] },
  targets: [{ id: 'launch', section: 10, parallel: [6, 6], single: [11, 13] }] };

test('week plan is read from the roadmap table, with live item states', () => {
  const s = readSchedule(cfg, md, issues, 'U', '2026-12-03T15:47:28Z');
  assert.deepEqual(s.streams, [{ id: 'A', name: 'Experience' }, { id: 'B', name: 'Model' }]);
  assert.equal(s.weeks.length, 2);
  assert.equal(s.totalWeeks, 8);
  assert.deepEqual([s.weeks[1].from, s.weeks[1].to], [6, 8]);
  const a1 = s.weeks[0].streams[0].items;
  assert.deepEqual(a1.map((i) => [i.text, i.state]), [['V17-a published', 'review'], ['V17-b', null]]);
  assert.deepEqual(s.weeks[0].streams[1].items.map((i) => i.state), ['done', null]);
  assert.equal(s.weekPlan, 'U#L4');
  assert.equal(s.targets[0].source, 'U#L10');
  assert.equal(s.changed, false);
});

test('a later roadmap commit marks the projection as changed', () => {
  assert.equal(readSchedule(cfg, md, issues, 'U', '2026-12-10T00:00:00Z').changed, true);
});

test('codes match whole codes only, and plain words have no state', () => {
  assert.deepEqual(itemState('B-122', issues), { state: 'done', issues: [50] });
  assert.deepEqual(itemState('record move', issues), { state: null, issues: [] });
  assert.equal(itemState('B-12', issues).state, null);
});

test('no week table gives an empty plan, not an error', () => {
  const s = readSchedule(cfg, ['# Nothing'], [], 'U', null);
  assert.equal(s.weeks.length, 0);
  assert.equal(s.weekPlan, null);
});
