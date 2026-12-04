const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { normalize, search, route } = require('../../../workbook/assets/course.js');
const { parseClause, parseActs, stateAt } = require('../../../workbook/assets/visuals.js');

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../../../workbook/assets/course-data.js'), 'utf8'), sandbox);
const COURSE = sandbox.window.COURSE_DATA;
const first = query => search(COURSE, query)[0].chapter.id;
const chapter = (id, title, tags, topics) => ({ id, number: Number(id.slice(2)), title, tags, context: 'Data exchange', tier: 'T2 Developer', topics });

test('OPC UA variants and accents normalize without losing C# or .NET', () => {
  assert.equal(normalize('OPC-UA'), normalize('OPC UA'));
  assert.equal(normalize('OPCUA'), normalize('OPC UA'));
  assert.equal(normalize('C# .NET café'), 'c# .net cafe');
});
test('chapter title and tags outrank topic-only matches', () => {
  const topicOnly = chapter('ch01', 'Logging', [], [{ title: 'Certificate errors', text: '', href: 'a' }]);
  const tagged = chapter('ch02', 'Trust', ['Certificate'], []);
  const titled = chapter('ch03', 'Certificate exchange', [], []);
  assert.deepEqual(search([topicOnly, tagged, titled], 'certif').map(result => result.chapter.id), ['ch03', 'ch02', 'ch01']);
  assert.deepEqual(search([topicOnly], 'certif')[0].topics.map(topic => topic.href), ['a']);
});
test('multiword queries can match different fields; empty and unknown return no results', () => {
  const match = chapter('ch04', 'Client', ['OPC-UA'], [{ title: 'Uses certificates', text: '', href: 'b' }]);
  assert.equal(search([match], 'opcua certif').length, 1);
  assert.deepEqual(search([match], '   '), []);
  assert.deepEqual(search([match], 'unfindable'), []);
  assert.deepEqual(search([match], '[]('), []);
});
test('course search finds chapters from metadata, never slide bodies', () => {
  assert.equal(first('entitlements'), 'ch05');
  assert.equal(first('mqtt'), 'ch44');
  assert.deepEqual(search(COURSE, 'opc-ua').map(result => result.chapter.id), search(COURSE, 'OPC UA').map(result => result.chapter.id));
  assert.ok(search(COURSE, 'C#').length > 0);
  for (const entry of COURSE) for (const topic of entry.topics) assert.deepEqual(Object.keys(topic).sort(), ['href', 'id', 'text', 'title']);
});
test('routes preserve valid deep links and reject malformed/unknown fragments', () => {
  const ids = ['ch08-t01-s01', 'ch08-t01-s02'];
  assert.equal(route(ids, ''), 0);
  assert.equal(route(ids, '#ch08-t01-s02'), 1);
  assert.equal(route(ids, '#missing'), -1);
  assert.equal(route(ids, '#%FF'), -1);
});
test('scene clauses parse with their arguments and reject unknown verbs', () => {
  assert.deepEqual(parseClause('flow plc var 42 %'), { verb: 'flow', targets: ['plc', 'var'], text: '42 %' });
  assert.deepEqual(parseClause('set label Level 42.5 %'), { verb: 'set', targets: ['label'], text: 'Level 42.5 %' });
  assert.deepEqual(parseActs('ok a b; ; unlink a b'), [{ verb: 'ok', targets: ['a', 'b'], text: '' }, { verb: 'unlink', targets: ['a', 'b'], text: '' }]);
  for (const bad of ['jump a', 'link a', 'set a', 'glow']) assert.throws(() => parseClause(bad));
});
test('scene state at step k replays steps 1..k deterministically', () => {
  const model = {
    actors: [{ id: 'a', value: '1', hidden: false }, { id: 'b', value: null, hidden: true }],
    wires: [{ from: 'a', to: 'b', hidden: false }],
    steps: [parseActs('set a 2; show b'), parseActs('cut a b; fail b'), parseActs('unlink a b; clear b')],
  };
  assert.deepEqual(stateAt(model, 0), { actors: { a: { value: '1', status: '', hidden: false }, b: { value: null, status: '', hidden: true } }, wires: { 'a|b': { hidden: false, cut: false } } });
  assert.equal(stateAt(model, 2).wires['a|b'].cut, true);
  assert.equal(stateAt(model, 2).actors.b.status, 'fail');
  assert.deepEqual(stateAt(model, 3).wires['a|b'], { hidden: true, cut: false });
  assert.equal(stateAt(model, 3).actors.b.status, '');
  assert.deepEqual(stateAt(model, 1), stateAt(model, 1));
});
