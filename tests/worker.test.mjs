import test from 'node:test';
import assert from 'node:assert/strict';
import { handleRequest, TOOLS } from '../worker/inscription-mcp-worker.mjs';

test('inscription Worker serves /health and /inscriptions with 18 records', async () => {
  const h = await handleRequest(new Request('https://internal/health'));
  assert.equal(h.status, 200);
  const hb = await h.json();
  assert.equal(hb.count, 18);
  assert.equal(hb.tool_count, TOOLS.length);

  const d = await handleRequest(new Request('https://internal/inscriptions'));
  assert.equal(d.status, 200);
  const db = await d.json();
  assert.equal(db.inscriptions.length, 18);
});

test('inscription MCP /mcp handles tools/list, search_inscriptions, and get_inscription by URN', async () => {
  const list = await (
    await handleRequest(
      new Request('https://internal/mcp', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
      })
    )
  ).json();
  assert.equal(list.result.tools.length, 3);

  const search = await (
    await handleRequest(
      new Request('https://internal/mcp', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 2,
          method: 'tools/call',
          params: { name: 'search_inscriptions', arguments: { query: 'Vallipuram' } },
        }),
      })
    )
  ).json();
  const searchPayload = JSON.parse(search.result.content[0].text);
  assert.ok(searchPayload.total_matches >= 1);

  const getRes = await (
    await handleRequest(
      new Request('https://internal/mcp', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 3,
          method: 'tools/call',
          params: { name: 'get_inscription', arguments: { id: 'lanka:inscription/lk_vallipuram_epigraphy' } },
        }),
      })
    )
  ).json();
  const getPayload = JSON.parse(getRes.result.content[0].text);
  assert.equal(getPayload.found, true);
  assert.equal(getPayload.inscription.urn, 'lanka:inscription/lk_vallipuram_epigraphy');
});
