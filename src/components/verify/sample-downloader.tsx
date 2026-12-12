"use client";

import { useState } from "react";
import { FileText, FileCheck, FileWarning, Loader2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  generateSampleBankStatement,
  generateSampleContract,
  generateSamplePIIDoc,
  downloadBlob,
} from "@/lib/sample-files";

const SAMPLES = [
  {
    id: "bank",
    name: "Sample bank statement",
    desc: "10 fake transactions. Test Extract Studio, redaction, convert tools.",
    filename: "sample-bank-statement.pdf",
    icon: FileText,
    generate: generateSampleBankStatement,
  },
  {
    id: "contract",
    name: "Sample 3-page contract",
    desc: "Realistic length. Test split, merge, page extract, remove pages, and signature workflows.",
    filename: "sample-contract.pdf",
    icon: FileCheck,
    generate: generateSampleContract,
  },
  {
    id: "pii",
    name: "Sample PII document",
    desc: "Fake SSN, credit card, email, phone. Test Auto-Redact, Search & Redact, and PII Scanner safely.",
    filename: "sample-pii.pdf",
    icon: FileWarning,
    generate: generateSamplePIIDoc,
  },
] as const;

export function SampleDownloader() {
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDownload = async (sample: (typeof SAMPLES)[number]) => {
    setLoading(sample.id);
    setError(null);
    try {
      const blob = await sample.generate();
      downloadBlob(blob, sample.filename);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate sample"
      );
    } finally {
      setLoading(null);
    }
  };

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-3">
        {SAMPLES.map((sample) => {
          const Icon = sample.icon;
          const isLoading = loading === sample.id;
          return (
            <Card key={sample.id} className="overflow-hidden">
              <CardContent className="flex h-full flex-col p-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-foreground">
                  {sample.name}
                </h3>
                <p className="mt-1 flex-1 text-xs leading-relaxed text-muted-foreground">
                  {sample.desc}
                </p>
                <Button
                  onClick={() => handleDownload(sample)}
                  disabled={isLoading}
                  variant="outline"
                  size="sm"
                  className="mt-4 w-full gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Generating…
                    </>
                  ) : (
                    <>
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
      {error && (
        <p className="mt-3 text-xs text-destructive">
          Error: {error}. Try refreshing the page.
        </p>
      )}
    </div>
  );
}