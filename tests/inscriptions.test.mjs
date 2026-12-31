import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SHA256_RE = /^[0-9a-f]{64}$/;
const INSCRIPTION_URN_RE = /^lanka:inscription\/[A-Za-z0-9._:-]+$/;
const SITE_URN_RE = /^lanka:site\/[A-Za-z0-9._:-]+$/;

test('data/inscriptions.json matches SHA-256 pin in data/manifest.json', () => {
  const manifest = JSON.parse(readFileSync(join(root, 'data', 'manifest.json'), 'utf8'));
  const raw = readFileSync(join(root, 'data', 'inscriptions.json'), 'utf8').replace(/\r\n/g, '\n');
  const actualSha = crypto.createHash('sha256').update(raw, 'utf8').digest('hex');

  assert.match(manifest.dataset.sha256, SHA256_RE);
  assert.match(manifest.upstream_source.sha256, SHA256_RE);
  assert.equal(actualSha, manifest.dataset.sha256);

  const data = JSON.parse(raw);
  assert.equal(data.count, 18);
  assert.equal(data.inscriptions.length, 18);
  assert.equal(manifest.dataset.count, 18);
});

test('all 18 inscription records have valid URNs, coordinates, bilingual glosses, and primary_source envelopes', () => {
  const data = JSON.parse(readFileSync(join(root, 'data', 'inscriptions.json'), 'utf8'));
  const seenIds = new Set();

  for (const rec of data.inscriptions) {
    assert.ok(!seenIds.has(rec.id), `Duplicate inscription id: ${rec.id}`);
    seenIds.add(rec.id);

    assert.match(rec.urn, INSCRIPTION_URN_RE);
    assert.match(rec.site_urn, SITE_URN_RE);
    assert.ok(typeof rec.coordinates.lat === 'number' && typeof rec.coordinates.lng === 'number');
    assert.ok(rec.labels.en && rec.labels.si, `Missing bilingual labels for ${rec.id}`);
    assert.ok(rec.script_period.en && rec.script_period.si, `Missing script_period for ${rec.id}`);
    assert.ok(rec.diplomatic_excerpt && rec.diplomatic_excerpt.length > 0);
    assert.ok(rec.editorial_gloss.en && rec.editorial_gloss.si);

    const env = rec.evidence_envelope;
    assert.equal(env.schema_version, 1);
    assert.equal(env.subject_urn, rec.urn);
    assert.equal(env.object_urn, rec.site_urn);
    assert.equal(env.epistemic_tier, 'primary_source');
    assert.equal(env.verification_status, 'verified');
    assert.ok(Array.isArray(env.source_receipts) && env.source_receipts.length >= 1);
    assert.equal(env.source_receipts[0].witness_tier, 'primary_source');
    assert.match(env.source_receipts[0].sha256, SHA256_RE);
  }
});

test('public inscription dataset contains zero private corpus leaks', () => {
  const raw = readFileSync(join(root, 'data', 'inscriptions.json'), 'utf8');
  for (const forbidden of [/\bwaha\x72aka\b/i, /\bbuddha-birthpl\x61ce-atlas\b/i, /\bpath-to-\x6eibbana\b/i]) {
    assert.equal(forbidden.test(raw), false, `Privacy leak matched ${forbidden}`);
  }
});
