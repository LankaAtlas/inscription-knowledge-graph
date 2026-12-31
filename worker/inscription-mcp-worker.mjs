/**
 * Zero-dependency Stateless Read-Only MCP & Open-Data Worker
 * for LankaAtlas Inscription Knowledge Graph (18 verified Sri Lankan inscriptions).
 */
import dataset from '../data/inscriptions.json' with { type: 'json' };
import manifest from '../data/manifest.json' with { type: 'json' };

export const PROTOCOL_VERSION = '2024-11-05';
export const SERVER_INFO = Object.freeze({
  name: 'lankaatlas-inscription-mcp',
  version: '0.1.0',
});

const MAX_BODY_BYTES = 16 * 1024;
const CORS_HEADERS = Object.freeze({
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST, GET, OPTIONS',
  'access-control-allow-headers': 'content-type, accept, mcp-protocol-version',
  'cache-control': 'no-store',
});

const BY_ID = new Map(dataset.inscriptions.map((rec) => [rec.id, rec]));
const BY_URN = new Map(dataset.inscriptions.map((rec) => [rec.urn, rec]));

export const TOOLS = Object.freeze([
  {
    name: 'inscription_overview',
    description: 'Return verified counts, SHA-256 manifest, upstream pin, and scope boundaries for the Sri Lankan Inscription Knowledge Graph.',
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'search_inscriptions',
    description: 'Search verified Sri Lankan inscriptions by query (site name, script period, excerpt, or gloss) or district_id.',
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string' },
        district_id: { type: 'string' },
        limit: { type: 'integer', minimum: 1, maximum: 50 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_inscription',
    description: 'Return the full epigraphic record and @lankaatlas/core v1 Evidence Envelope by inscription id or lanka:inscription/<id> URN.',
    annotations: { readOnlyHint: true, idempotentHint: true },
    inputSchema: {
      type: 'object',
      required: ['id'],
      properties: {
        id: { type: 'string', description: 'Inscription ID (e.g. lk_vallipuram_epigraphy) or URN (lanka:inscription/lk_vallipuram_epigraphy).' },
      },
      additionalProperties: false,
    },
  },
]);

function callTool(name, args = {}) {
  if (name === 'inscription_overview') {
    return {
      service: SERVER_INFO.name,
      version: SERVER_INFO.version,
      count: dataset.count,
      dataset_sha256: manifest.dataset.sha256,
      upstream_source: manifest.upstream_source,
      urn_prefix: 'lanka:inscription/',
    };
  }
  if (name === 'search_inscriptions') {
    const q = String(args?.query ?? '').trim().toLowerCase();
    const district = String(args?.district_id ?? '').trim().toLowerCase();
    const limit = Math.min(50, Math.max(1, Number(args?.limit) || 20));
    const matches = dataset.inscriptions.filter((rec) => {
      if (district && district !== 'all' && rec.district_id.toLowerCase() !== district) return false;
      if (!q) return true;
      const hay = [
        rec.id,
        rec.urn,
        rec.district_id,
        rec.labels.en,
        rec.labels.si,
        rec.labels.ta ?? '',
        rec.script_period.en,
        rec.script_period.si,
        rec.diplomatic_excerpt,
        rec.editorial_gloss.en,
        rec.editorial_gloss.si,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
    return {
      total_matches: matches.length,
      results: matches.slice(0, limit).map((rec) => ({
        id: rec.id,
        urn: rec.urn,
        site_urn: rec.site_urn,
        district_id: rec.district_id,
        labels: rec.labels,
        script_period: rec.script_period,
      })),
    };
  }
  if (name === 'get_inscription') {
    const key = String(args?.id ?? '').trim();
    const rec = BY_ID.get(key) ?? BY_URN.get(key) ?? null;
    return rec ? { found: true, inscription: rec } : { found: false };
  }
  throw new Error(`Unknown tool: "${name}"`);
}

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...CORS_HEADERS, ...extraHeaders },
  });
}

export async function handleRequest(request) {
  const url = new URL(request.url);

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '/health' || url.pathname === '/healthz')) {
    return jsonResponse({
      service: SERVER_INFO.name,
      version: SERVER_INFO.version,
      status: 'ok',
      ok: true,
      count: dataset.count,
      dataset_sha256: manifest.dataset.sha256,
      tool_count: TOOLS.length,
    });
  }

  if (request.method === 'GET' && url.pathname === '/inscriptions') {
    return jsonResponse({ manifest, ...dataset });
  }

  if (url.pathname === '/mcp' || url.pathname === '/api/mcp') {
    if (request.method !== 'POST') {
      return jsonResponse({ error: 'Use POST JSON-RPC 2.0 with application/json.' }, 405, { allow: 'POST, OPTIONS' });
    }
    const contentType = (request.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('application/json')) {
      return jsonResponse({ error: 'Expected Content-Type: application/json.' }, 415);
    }
    const rawText = await request.text();
    if (new TextEncoder().encode(rawText).byteLength > MAX_BODY_BYTES) {
      return jsonResponse({ error: 'Request body exceeds 16 KiB limit.' }, 413);
    }
    let req;
    try {
      req = JSON.parse(rawText);
    } catch {
      return jsonResponse({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, 400);
    }
    const { id, method, params } = req;
    if (method === 'notifications/initialized') {
      return new Response(null, { status: 202, headers: CORS_HEADERS });
    }
    if (method === 'initialize') {
      return jsonResponse({
        jsonrpc: '2.0',
        id,
        result: { protocolVersion: PROTOCOL_VERSION, capabilities: { tools: {} }, serverInfo: SERVER_INFO },
      });
    }
    if (method === 'tools/list') {
      return jsonResponse({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    }
    if (method === 'tools/call') {
      try {
        const data = callTool(params?.name, params?.arguments);
        return jsonResponse({
          jsonrpc: '2.0',
          id,
          result: { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] },
        });
      } catch (err) {
        return jsonResponse({ jsonrpc: '2.0', id, error: { code: -32602, message: String(err?.message ?? err) } });
      }
    }
    return jsonResponse({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
  }

  return jsonResponse({ error: 'Not found. Use POST /mcp, GET /inscriptions, or GET /health.' }, 404);
}

export default { fetch: handleRequest };
