import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { FileText, Loader2, Scale, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { analyzeConflicts } from "@/lib/analyze.functions";
import { JURISDICTIONS } from "@/lib/analysis-schema";
import { extractPdfText } from "@/lib/pdf-text";
import { Report } from "@/components/Report";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LexForge – Regulatory Conflict Resolver" },
      { name: "description", content: "Describe a product, pick jurisdictions and let AI map conflicting legal requirements, risks and compliance strategies." },
      { property: "og:title", content: "LexForge – Regulatory Conflict Resolver" },
      { property: "og:description", content: "AI-powered cross-jurisdictional conflict matrix for global products." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const EXAMPLE = "A mobile fintech app that uses facial recognition for KYC, stores transaction history for 10 years, offers AI-driven credit scoring, and lets users aged 16+ send cross-border payments. User data is stored on AWS us-east-1.";

function Index() {
  const [product, setProduct] = useState("");
  const [selected, setSelected] = useState<string[]>(["European Union", "United States (Federal)", "India"]);
  const [custom, setCustom] = useState("");
  const [docs, setDocs] = useState<{ name: string; text: string }[]>([]);
  const [reading, setReading] = useState(false);
  const analyze = useServerFn(analyzeConflicts);
  const mutation = useMutation({
    mutationFn: analyze,
    onSuccess: (r) => { if (r.error) toast.error(r.error); },
    onError: () => toast.error("The analysis could not be completed. Please try again."),
  });

  const toggle = (j: string) => setSelected((s) => (s.includes(j) ? s.filter((x) => x !== j) : s.length >= 10 ? s : [...s, j]));

  async function onFiles(files: FileList | null) {
    if (!files) return;
    setReading(true);
    try {
      for (const f of Array.from(files).slice(0, 5 - docs.length)) {
        if (f.type !== "application/pdf") { toast.error(`${f.name} is not a PDF`); continue; }
        const text = await extractPdfText(f);
        if (!text.trim()) { toast.error(`No readable text in ${f.name}`); continue; }
        setDocs((d) => [...d, { name: f.name, text }]);
      }
    } catch { toast.error("Could not read that PDF."); }
    setReading(false);
  }

  const canRun = product.trim().length >= 10 && selected.length >= 2 && !mutation.isPending && !reading;
  const result = mutation.data?.analysis;

  return (
    <div className="min-h-screen">
      <header className="bg-forge text-primary-foreground">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="flex items-center gap-2 text-accent"><Scale className="size-6" /><span className="font-serif text-xl font-bold tracking-wide">LexForge</span></div>
          <h1 className="mt-6 max-w-3xl font-serif text-4xl font-bold leading-tight md:text-5xl">Where laws collide, find the path that holds up everywhere.</h1>
          <p className="mt-4 max-w-2xl text-primary-foreground/75">Describe your product, choose the markets you operate in, and LexForge maps the conflicting legal requirements, the gaps, and defensible ways to comply.</p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="rounded-lg border bg-card p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <label htmlFor="product" className="font-serif text-lg font-semibold">1. Product or feature</label>
              <button className="text-sm text-muted-foreground underline" onClick={() => setProduct(EXAMPLE)}>Use example</button>
            </div>
            <Textarea id="product" value={product} onChange={(e) => setProduct(e.target.value)} rows={7} maxLength={5000} className="mt-3" placeholder="What does it do, what data does it collect, where is it stored, who uses it…" />

            <h2 className="mt-6 font-serif text-lg font-semibold">3. Legal documents (optional PDF)</h2>
            <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed p-5 text-sm text-muted-foreground hover:bg-muted">
              {reading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
              {reading ? "Reading PDF…" : "Upload regulations, contracts or policies (up to 5)"}
              <input type="file" accept="application/pdf" multiple className="sr-only" onChange={(e) => { void onFiles(e.target.files); e.target.value = ""; }} />
            </label>
            {docs.length > 0 && (
              <ul className="mt-3 space-y-2">
                {docs.map((d, i) => (
                  <li key={d.name + i} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-md bg-muted px-3 py-2 text-sm">
                    <FileText className="size-4 text-accent" /><span className="truncate">{d.name}</span>
                    <button aria-label={`Remove ${d.name}`} onClick={() => setDocs((x) => x.filter((_, k) => k !== i))}><X className="size-4" /></button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-lg border bg-card p-6 shadow-sm">
            <h2 className="font-serif text-lg font-semibold">2. Jurisdictions <span className="text-sm font-normal text-muted-foreground">({selected.length} selected, 2–10)</span></h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {[...JURISDICTIONS, ...selected.filter((s) => !(JURISDICTIONS as readonly string[]).includes(s))].map((j) => {
                const on = selected.includes(j);
                return (
                  <button key={j} aria-pressed={on} onClick={() => toggle(j)} className={`rounded-full border px-3 py-1 text-sm transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "hover:border-accent"}`}>{j}</button>
                );
              })}
            </div>
            <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); const c = custom.trim(); if (c && !selected.includes(c)) toggle(c); setCustom(""); }}>
              <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Add another (e.g. Nigeria)" className="min-w-0 flex-1 rounded-md border bg-background px-3 py-2 text-sm" />
              <Button type="submit" variant="secondary">Add</Button>
            </form>
            <Button className="mt-6 w-full" size="lg" disabled={!canRun} onClick={() => mutation.mutate({ data: { product, jurisdictions: selected, documents: docs } })}>
              {mutation.isPending ? <><Loader2 className="size-4 animate-spin" /> Analysing laws… (can take a minute)</> : "Find regulatory conflicts"}
            </Button>
            <p className="mt-3 text-xs text-muted-foreground">AI-generated analysis for research only — not legal advice. Verify citations with qualified counsel.</p>
          </div>
        </section>

        {result && <Report analysis={result} jurisdictions={result.matrix.length ? [...new Set(result.matrix.flatMap((m) => [m.jurisdictionA, m.jurisdictionB]))] : selected} />}
      </main>
    </div>
  );
}
