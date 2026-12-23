import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.mjs';

test('the Worker starts the deploy workflow on main', async t => {
  const fetchMock = t.mock.method(
    globalThis,
    'fetch',
    async () => new Response(null, { status: 204 })
  );
  await worker.scheduled({}, { GITHUB_TOKEN: 'test' });
  const [url, init] = fetchMock.mock.calls[0].arguments;
  assert.match(
    url,
    /\/repos\/mardesnic\/villa-dvori\/actions\/workflows\/deploy\.yml\/dispatches$/
  );
  assert.equal(init.method, 'POST');
  assert.equal(init.headers.authorization, 'Bearer test');
  assert.ok(init.headers['user-agent']);
  assert.deepEqual(JSON.parse(init.body), { ref: 'main' });
});

test('the Worker fails loudly without a token or when GitHub refuses', async t => {
  t.mock.method(
    globalThis,
    'fetch',
    async () => new Response('{}', { status: 401 })
  );
  await assert.rejects(worker.scheduled({}, {}), /GITHUB_TOKEN/);
  await assert.rejects(worker.scheduled({}, { GITHUB_TOKEN: 'x' }), /401/);
});
