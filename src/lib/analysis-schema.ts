export const JURISDICTIONS = [
  "European Union", "United States (Federal)", "California", "United Kingdom", "India", "China",
  "Brazil", "Canada", "Japan", "Singapore", "Australia", "South Korea", "UAE", "Saudi Arabia", "Germany", "France",
] as const;

export type Severity = "critical" | "high" | "medium" | "low";

export interface Requirement { jurisdiction: string; law: string; requirement: string; citation: string; sourceUrl: string }
export interface Conflict {
  title: string; jurisdictionA: string; jurisdictionB: string; requirementA: string; requirementB: string;
  severity: Severity; explanation: string; citations: { label: string; url: string }[];
}
export interface MatrixCell { jurisdictionA: string; jurisdictionB: string; level: "conflict" | "tension" | "compatible"; note: string }
export interface Risk { jurisdiction: string; risk: string; missingRequirement: string; severity: Severity }
export interface Suggestion { title: string; strategy: string; appliesTo: string[]; defensibility: string }
export interface Analysis {
  summary: string; overallRisk: Severity; requirements: Requirement[]; conflicts: Conflict[];
  matrix: MatrixCell[]; risks: Risk[]; suggestions: Suggestion[];
}

const str = { type: "string" } as const;
const sev = { type: "string", enum: ["critical", "high", "medium", "low"] } as const;
const obj = (props: Record<string, unknown>) => ({ type: "object", properties: props, required: Object.keys(props), additionalProperties: false });
const arr = (items: unknown) => ({ type: "array", items });

export const analysisJsonSchema = obj({
  summary: str, overallRisk: sev,
  requirements: arr(obj({ jurisdiction: str, law: str, requirement: str, citation: str, sourceUrl: str })),
  conflicts: arr(obj({ title: str, jurisdictionA: str, jurisdictionB: str, requirementA: str, requirementB: str, severity: sev, explanation: str, citations: arr(obj({ label: str, url: str })) })),
  matrix: arr(obj({ jurisdictionA: str, jurisdictionB: str, level: { type: "string", enum: ["conflict", "tension", "compatible"] }, note: str })),
  risks: arr(obj({ jurisdiction: str, risk: str, missingRequirement: str, severity: sev })),
  suggestions: arr(obj({ title: str, strategy: str, appliesTo: arr(str), defensibility: str })),
});
