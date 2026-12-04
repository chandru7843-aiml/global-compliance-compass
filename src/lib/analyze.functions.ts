import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Analysis } from "./analysis-schema";

const Input = z.object({
  product: z.string().trim().min(10).max(5000),
  jurisdictions: z.array(z.string().min(1).max(80)).min(2).max(10),
  documents: z.array(z.object({ name: z.string().max(200), text: z.string().max(60000) })).max(5),
});

export const analyzeConflicts = createServerFn({ method: "POST" })
  .inputValidator((d) => Input.parse(d))
  .handler(async ({ data }): Promise<{ analysis: Analysis | null; error: string | null }> => {
    const { runAnalysis } = await import("./analyze.server");
    try {
      return { analysis: await runAnalysis(data), error: null };
    } catch (e) {
      console.error("analysis failed", e);
      const name = e instanceof Error ? e.name : "";
      if (name === "PaymentRequiredError") return { analysis: null, error: "AI credits are used up. Add credits in your workspace and try again." };
      if (name === "RateLimitError") return { analysis: null, error: "Too many requests right now. Please wait a minute and try again." };
      return { analysis: null, error: "The analysis could not be completed. Please try again." };
    }
  });
