import crypto from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const defaultSource = resolve(root, '..', '..', 'lanka-atlas', 'data', 'atlas-sites.json');
const sourcePath = process.argv[2] ? resolve(process.argv[2]) : defaultSource;

const sourceRaw = readFileSync(sourcePath);
const sourceSha256 = crypto.createHash('sha256').update(sourceRaw).digest('hex');
const atlas = JSON.parse(sourceRaw.toString('utf8'));

const specimens = atlas.sites
  .filter((site) => Boolean(site.epigraphy_excerpt))
  .map((site) => {
    const ex = site.epigraphy_excerpt;
    const inscriptionId = `${site.id}_epigraphy`;
    return {
      id: inscriptionId,
      urn: `lanka:inscription/${inscriptionId}`,
      site_urn: `lanka:site/${site.id}`,
      site_id: site.id,
      district_id: site.district_id,
      coordinates: {
        lat: site.lat,
        lng: site.lng,
      },
      labels: {
        en: site.name_en,
        si: site.name_si,
        ...(site.name_ta ? { ta: site.name_ta } : {}),
      },
      script_period: {
        en: ex.script_en,
        si: ex.script_si,
      },
      diplomatic_excerpt: ex.phrase,
      editorial_gloss: {
        en: ex.gloss_en,
        si: ex.gloss_si,
      },
      evidence_envelope: {
        schema_version: 1,
        claim_id: `claim:${inscriptionId}`,
        subject_urn: `lanka:inscription/${inscriptionId}`,
        predicate: 'located_at',
        object_value: site.name_en,
        object_urn: `lanka:site/${site.id}`,
        epistemic_tier: 'primary_source',
        verification_status: 'verified',
        quote_free: false,
        source_receipts: [
          {
            edition_id: ex.source_id || 'lanka-atlas-epigraphy-v6',
            locator: `${site.id} (${ex.script_en})`,
            source_url: `https://lankaatlas.org/?site=${encodeURIComponent(site.id)}`,
            sha256: sourceSha256,
            witness_tier: 'primary_source',
          },
        ],
      },
    };
  })
  .sort((a, b) => a.id.localeCompare(b.id));

const dataset = {
  schema_version: 1,
  generated_from: 'chamarairesh1982/lanka-atlas:data/atlas-sites.json',
  source_sha256: sourceSha256,
  count: specimens.length,
  inscriptions: specimens,
};

mkdirSync(join(root, 'data'), { recursive: true });
const datasetText = JSON.stringify(dataset, null, 2) + '\n';
const datasetSha256 = crypto.createHash('sha256').update(datasetText, 'utf8').digest('hex');

writeFileSync(join(root, 'data', 'inscriptions.json'), datasetText, 'utf8');
writeFileSync(
  join(root, 'data', 'manifest.json'),
  JSON.stringify(
    {
      schema_version: 1,
      dataset: {
        path: 'data/inscriptions.json',
        count: specimens.length,
        sha256: datasetSha256,
      },
      upstream_source: {
        repository: 'https://github.com/chamarairesh1982/lanka-atlas',
        path: 'data/atlas-sites.json',
        sha256: sourceSha256,
      },
    },
    null,
    2
  ) + '\n',
  'utf8'
);

console.log(`Built ${specimens.length} verified inscription records (SHA-256: ${datasetSha256.slice(0, 12)}...).`);
