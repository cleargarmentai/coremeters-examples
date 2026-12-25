// Offline checks for the exported workflow. No n8n account or network required.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const flow = JSON.parse(readFileSync(new URL('./schemafix.json', import.meta.url)));
const nodes = new Map(flow.nodes.map(n => [n.name, n]));
const key = 'trial1.synthetic';
const free = { 'x-cost-usd': '0', 'x-coremeters-usage-units': '0' };
function run(sample, response = {}, apiKey = key) {
  let next = 'Run example', item = {}, calls = 0;
  const results = new Map();
  const lookup = name => ({ first: () => ({ json: results.get(name) }) });
  for (let step = 0; step < nodes.size; step++) {
    const { type, parameters: p } = nodes.get(next);
    let branch = 0;
    if (type === 'n8n-nodes-base.code') {
      const input = { first: () => ({ json: item }), all: () => [{ json: item }] };
      item = new Function('$input', '$', p.jsCode)(input, lookup)[0].json;
      if (next === 'Sample input') Object.assign(item, sample);
    } else if (type === 'n8n-nodes-base.if') {
      const [c] = p.conditions.conditions;
      assert.equal(c.operator.operation, 'true');
      const [, field] = c.leftValue.match(/^=\{\{ \$json\.(\w+) \}\}$/);
      assert.equal(typeof item[field], 'boolean');
      branch = item[field] ? 0 : 1;
    } else if (type === 'n8n-nodes-base.httpRequest') {
      assert.equal(p.method, 'POST');
      assert.equal(p.options.redirect.redirect.followRedirects, false);
      if (calls++ === 0) {
        assert.equal(p.url, 'https://schemafix.io/sandbox/keys');
        assert.ok(!p.sendBody && !p.sendHeaders);
        item = { api_key: apiKey };
      } else {
        assert.equal(item.api_key, key);
        assert.equal(p.url, 'https://schemafix.io/');
        assert.equal(p.contentType, 'raw');
        assert.equal(p.rawContentType, 'text/plain');
        assert.equal(p.body, "={{ $('Parse locally').first().json.raw }}");
        assert.deepEqual(p.headerParameters.parameters, [{ name: 'Authorization', value: "={{ 'Bearer ' + $json.api_key }}" }]);
        assert.equal(p.options.response.response.outputPropertyName, 'data');
        item = { data: '{"status":"ok"}', headers: free, statusCode: 200, ...response };
      }
    } else assert.equal(type, 'n8n-nodes-base.manualTrigger');
    results.set(next, item);
    const outputs = flow.connections[next];
    if (!outputs) return { calls, item };
    next = outputs.main[branch][0].node;
  }
  throw Error('Unexpected loop');
}
test('free demo repairs once and only returns expected fields', () => {
  assert.equal(flow.active, false);
  assert.ok(flow.nodes.every(n => !n.credentials && !n.retryOnFail));
  assert.deepEqual(run(), { calls: 2, item: { action: 'accept', repaired: true, fields: { status: 'ok' } } });
});
test('missing required fields trigger a retry signal without re-running the model', () => {
  assert.deepEqual(run({ requireOrderId: true }).item, { action: 'retry', repaired: true, invalid: ['orderId'] });
});
test('well-formed input bypasses both HTTP steps even on schema mismatch', () => {
  const good = run({ raw: '{"status":"ok","orderId":"A1","extra":true}', requireOrderId: true });
  assert.equal(good.calls, 0);
  assert.deepEqual(good.item.fields, { status: 'ok', orderId: 'A1' });
  for (const raw of ['null','[]','{"status":"ok","orderId":42}','{"status":"ok","orderId":" "}']) {
    const result = run({ raw, requireOrderId: true });
    assert.equal(result.calls, 0);
    assert.equal(result.item.action, 'retry');
  }
});
test('reject non-trial keys and unexpected or metered responses', () => {
  assert.throws(() => run({}, {}, 'wrong-key'), /sandbox key/);
  for (const response of [{ statusCode: 429 }, { headers: {} }, { headers: { ...free, 'x-cost-usd': '1' } }, { data: '{' }]) {
    assert.throws(() => run({}, response));
  }
  assert.throws(() => run({ raw: '' }), /non-empty/);
});

test('ten synthetic pilot cases compare retry decisions offline', () => {
  const cases = JSON.parse(readFileSync(new URL('./pilot.json', import.meta.url)));
  assert.equal(cases.length, 10);
  let baseline = 0, after = 0;
  for (const [index, { raw, requireOrderId, repair, expected }] of cases.entries()) {
    const { calls, item } = run({ raw, requireOrderId }, { data: repair });
    assert.equal(calls, repair ? 2 : 0);
    assert.equal(item.action, expected);
    baseline += Number(Boolean(repair) || item.action === 'retry');
    after += Number(item.action === 'retry');
    console.log('Case', index + 1, repair ? 'repair' : 'local', item.action);
  }
  assert.deepEqual([baseline, after], [8, 6]);
});

test('the public quickstarts use the counted workflow release and browser demo', () => {
  for (const path of ['./README.md','../README.md']) {
    const readme = readFileSync(new URL(path, import.meta.url), 'utf8');
    assert.ok(readme.includes('https://github.com/cleargarmentai/coremeters-examples/releases/download/n8n-v1.0.0/schemafix.json'));
    assert.ok(readme.includes('https://coremeters.com/n8n-json-repair?utm_source=github#demo'));
    assert.ok(!readme.includes('/main/n8n/schemafix.json'));
  }
});
