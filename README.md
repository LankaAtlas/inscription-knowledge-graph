# Inscription Knowledge Graph (`LankaAtlas/inscription-knowledge-graph`)

> **Status:** Active v0.1 (Public · MIT) — Sri Lankan epigraphic & historical inscription knowledge graph in the [**LankaAtlas.org**](https://lankaatlas.org/) ecosystem.

Citation-first knowledge graph and structured open-data workspace for Sri Lankan Brāhmī, medieval Sinhala, Pāli, and Tamil historical inscriptions, linked to archaeological sites, dynasties, monastic patronage, and stable `lanka:inscription/<id>` URNs.

## Verified v0.1 Inventory

- **18 verified epigraphic specimens** deterministically seeded from [`chamarairesh1982/lanka-atlas`](https://github.com/chamarairesh1982/lanka-atlas) (`data/inscriptions.json`), SHA-256 pinned in `data/manifest.json`.
- **Stable URNs & `@lankaatlas/core` v1 Epistemic Envelopes:** Every specimen carries `lanka:inscription/<id>`, `lanka:site/<site_id>`, bilingual/trilingual site labels, script periodization, diplomatic excerpt, editorial gloss, and SHA-256 primary-source receipt.

```sh
npm run build   # Regenerate data/inscriptions.json + data/manifest.json from sibling lanka-atlas
npm run verify  # Validate SHA-256 manifest pin, URNs, envelopes, and privacy boundaries
```

## Ecosystem Links

- **Main Portal:** https://lankaatlas.org/
- **DhammaAtlas & Quote Verifier:** https://dhamma.lankaatlas.org/ ([`/verify/`](https://dhamma.lankaatlas.org/verify/))
- **Buddhist Historical Atlas:** https://history.lankaatlas.org/
- **Public Read-Only MCP Endpoint (No API Key):** https://mcp.lankaatlas.org/api/mcp

## Planned Evidence Standard

- **Primary Epigraphic Provenance:** Separate original inscription readings, published editions (e.g., *Epigraphia Zeylanica*, *Inscriptions of Ceylon*), translations, and historical interpretations.
- **Stable URN Grammar:** Every indexed epigraphic record uses `lanka:inscription/<id>` and cross-links to `dhamma:place/<id>` and `dhamma:concept/<id>` where attested.
- **Quote-Free & Verifiable Metadata:** SHA-256-pinned structured records with explicit uncertainty and paleographic dating tiers.

## Machine-Readable & AI Access

- **Ecosystem AI Discovery:** [`https://lankaatlas.org/llms.txt`](https://lankaatlas.org/llms.txt) · [`https://lankaatlas.org/llms-full.txt`](https://lankaatlas.org/llms-full.txt) · [`https://lankaatlas.org/ecosystem.json`](https://lankaatlas.org/ecosystem.json)
- **Ecosystem Sitemap:** [`https://lankaatlas.org/sitemap.xml`](https://lankaatlas.org/sitemap.xml)
- **Public Read-Only MCP Endpoint:** `https://mcp.lankaatlas.org/api/mcp` ([Health](https://mcp.lankaatlas.org/healthz))

## License

MIT
