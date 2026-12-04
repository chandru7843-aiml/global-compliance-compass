import { streamResponse } from "@lovable.dev/ai-gateway";
import { analysisJsonSchema, type Analysis } from "./analysis-schema";

const SYSTEM = `You are LexForge, an expert cross-jurisdictional regulatory counsel. Given a product/feature, a list of jurisdictions and optional uploaded legal texts, you:
1. Identify the applicable laws per jurisdiction (e.g. GDPR, CCPA/CPRA, DPDP Act, PIPL, LGPD, PIPEDA, APPI, PDPA, EU AI Act, DSA, sector laws) with precise article/section citations and official source URLs (eur-lex.europa.eu, legislation.gov.uk, govinfo.gov, etc.).
2. Find DIRECT conflicts where complying with one jurisdiction breaks another (data localisation vs transfer, retention minimums vs erasure rights, age thresholds, encryption/lawful access, consent models, content moderation duties).
3. Build a pairwise matrix covering EVERY pair of selected jurisdictions.
4. List compliance risks and missing requirements in the product as described.
5. Suggest legally defensible harmonised strategies (geo-segmentation, highest-common-denominator, data residency, contractual safeguards like SCCs).
Prefer uploaded document content when relevant and cite it as "Uploaded: <filename>". Be specific, never invent article numbers you are unsure of; say "verify" in the citation if uncertain. This is not legal advice.`;

export async function runAnalysis(input: { product: string; jurisdictions: string[]; documents: { name: string; text: string }[] }): Promise<Analysis> {
  const docs = input.documents.map((d) => `--- Uploaded: ${d.name} ---\n${d.text.slice(0, 40000)}`).join("\n\n");
  const user = `PRODUCT / FEATURE:\n${input.product}\n\nJURISDICTIONS: ${input.jurisdictions.join(", ")}\n\n${docs ? `UPLOADED DOCUMENTS:\n${docs}` : "No documents uploaded."}`;
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    instructions: SYSTEM,
    input: [{ role: "user", content: user }],
    text: { format: { type: "json_schema", name: "lexforge_analysis", schema: analysisJsonSchema, strict: true } },
  });
  let text = "";
  for await (const ev of stream) {
    if (ev.type === "response.output_text.delta") text += ev.delta;
  }
  return JSON.parse(text) as Analysis;
}
