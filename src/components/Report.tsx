import { ExternalLink } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Analysis, MatrixCell, Severity } from "@/lib/analysis-schema";

const sevClass: Record<Severity, string> = {
  critical: "bg-destructive text-destructive-foreground",
  high: "bg-warning text-foreground",
  medium: "bg-accent/40 text-foreground",
  low: "bg-success/20 text-foreground",
};
const Sev = ({ s }: { s: Severity }) => <span className={`rounded px-2 py-0.5 text-xs font-semibold uppercase ${sevClass[s]}`}>{s}</span>;
const levelClass: Record<MatrixCell["level"], string> = {
  conflict: "bg-destructive/15 text-destructive border-destructive/40",
  tension: "bg-warning/20 border-warning/50",
  compatible: "bg-success/15 border-success/40",
};
const Src = ({ url, label }: { url: string; label: string }) =>
  /^https?:\/\//.test(url) ? <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary underline">{label}<ExternalLink className="size-3" /></a> : <span>{label}</span>;

export function Report({ analysis: a, jurisdictions }: { analysis: Analysis; jurisdictions: string[] }) {
  const cell = (x: string, y: string) => a.matrix.find((m) => (m.jurisdictionA === x && m.jurisdictionB === y) || (m.jurisdictionA === y && m.jurisdictionB === x));
  return (
    <section className="mt-10">
      <div className="rounded-lg border bg-card p-6 shadow-sm">
        <div className="flex items-center gap-3"><h2 className="font-serif text-2xl font-bold">Analysis</h2><Sev s={a.overallRisk} /></div>
        <p className="mt-3 leading-relaxed text-muted-foreground">{a.summary}</p>
        <div className="mt-4 flex gap-6 text-sm"><span><b>{a.conflicts.length}</b> conflicts</span><span><b>{a.risks.length}</b> risks</span><span><b>{a.suggestions.length}</b> strategies</span></div>
      </div>
      <Tabs defaultValue="matrix" className="mt-6">
        <TabsList className="flex-wrap">
          <TabsTrigger value="matrix">Conflict matrix</TabsTrigger>
          <TabsTrigger value="conflicts">Conflicts</TabsTrigger>
          <TabsTrigger value="risks">Risks & gaps</TabsTrigger>
          <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
          <TabsTrigger value="laws">Applicable laws</TabsTrigger>
        </TabsList>

        <TabsContent value="matrix" className="overflow-x-auto rounded-lg border bg-card p-4">
          <table className="w-full border-separate border-spacing-1 text-sm">
            <thead><tr><th />{jurisdictions.map((j) => <th key={j} className="p-2 text-left font-semibold">{j}</th>)}</tr></thead>
            <tbody>
              {jurisdictions.map((r) => (
                <tr key={r}>
                  <th className="p-2 text-left font-semibold">{r}</th>
                  {jurisdictions.map((c) => {
                    if (r === c) return <td key={c} className="rounded bg-muted p-2 text-center text-muted-foreground">—</td>;
                    const m = cell(r, c);
                    return <td key={c} title={m?.note} className={`min-w-36 rounded border p-2 align-top ${m ? levelClass[m.level] : ""}`}><div className="font-semibold capitalize">{m?.level ?? "n/a"}</div><div className="mt-1 line-clamp-3 text-xs opacity-80">{m?.note}</div></td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </TabsContent>

        <TabsContent value="conflicts" className="space-y-4">
          {a.conflicts.length === 0 && <p className="text-muted-foreground">No direct conflicts found.</p>}
          {a.conflicts.map((c, i) => (
            <article key={i} className="rounded-lg border bg-card p-5">
              <div className="flex flex-wrap items-center gap-3"><h3 className="font-serif text-lg font-semibold">{c.title}</h3><Sev s={c.severity} /></div>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <div className="rounded-md bg-muted p-3"><div className="text-xs font-semibold uppercase text-muted-foreground">{c.jurisdictionA}</div><p className="mt-1 text-sm">{c.requirementA}</p></div>
                <div className="rounded-md bg-muted p-3"><div className="text-xs font-semibold uppercase text-muted-foreground">{c.jurisdictionB}</div><p className="mt-1 text-sm">{c.requirementB}</p></div>
              </div>
              <p className="mt-3 text-sm"><b>Why they conflict:</b> {c.explanation}</p>
              <div className="mt-2 flex flex-wrap gap-3 text-sm">{c.citations.map((s, k) => <Src key={k} url={s.url} label={s.label} />)}</div>
            </article>
          ))}
        </TabsContent>

        <TabsContent value="risks" className="space-y-3">
          {a.risks.map((r, i) => (
            <div key={i} className="rounded-lg border bg-card p-4">
              <div className="flex items-center gap-3"><span className="font-semibold">{r.jurisdiction}</span><Sev s={r.severity} /></div>
              <p className="mt-2 text-sm">{r.risk}</p>
              <p className="mt-1 text-sm text-muted-foreground"><b>Missing:</b> {r.missingRequirement}</p>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="suggestions" className="grid gap-4 md:grid-cols-2">
          {a.suggestions.map((s, i) => (
            <div key={i} className="rounded-lg border-l-4 border-accent bg-card p-5 shadow-sm">
              <h3 className="font-serif text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm">{s.strategy}</p>
              <p className="mt-2 text-sm text-muted-foreground"><b>Why it's defensible:</b> {s.defensibility}</p>
              <div className="mt-3 flex flex-wrap gap-1">{s.appliesTo.map((j) => <span key={j} className="rounded-full bg-secondary px-2 py-0.5 text-xs">{j}</span>)}</div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="laws" className="overflow-x-auto rounded-lg border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left"><tr><th className="p-3">Jurisdiction</th><th className="p-3">Law</th><th className="p-3">Requirement</th><th className="p-3">Citation</th></tr></thead>
            <tbody>{a.requirements.map((r, i) => (
              <tr key={i} className="border-t align-top"><td className="p-3 font-medium">{r.jurisdiction}</td><td className="p-3">{r.law}</td><td className="p-3">{r.requirement}</td><td className="p-3"><Src url={r.sourceUrl} label={r.citation} /></td></tr>
            ))}</tbody>
          </table>
        </TabsContent>
      </Tabs>
    </section>
  );
}
