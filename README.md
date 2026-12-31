# Inscription Knowledge Graph (`LankaAtlas/inscription-knowledge-graph`)

> **Status:** In Development (Public · MIT) — Sri Lankan epigraphic & historical inscription knowledge graph in the [**LankaAtlas.org**](https://lankaatlas.org/) ecosystem.

Citation-first knowledge graph and structured open-data workspace for Sri Lankan Brāhmī, medieval Sinhala, Pāli, and Tamil historical inscriptions, linked to archaeological sites, dynasties, monastic patronage, and stable `lanka:inscription/<id>` URNs.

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
