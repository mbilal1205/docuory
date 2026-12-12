"use client";

import { useState } from "react";
import { FileText, Loader2, Download, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  generateSampleBankStatement,
  downloadBlob,
} from "@/lib/sample-files";

export function BankSampleDownloader() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDownload = async () => {
    setLoading(true);
    setError(null);
    try {
      const blob = await generateSampleBankStatement();
      downloadBlob(blob, "sample-bank-statement.pdf");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate sample");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-2xl gap-4 sm:grid-cols-2">
      <Card>
        <CardContent className="flex flex-col p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <FileText className="h-5 w-5" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-foreground">
            Sample bank statement
          </h3>
          <p className="mt-1 flex-1 text-xs leading-relaxed text-muted-foreground">
            A realistic 10-transaction PDF generated in your browser. Test
            Extract Studio safely before trying a real statement.
          </p>
          <Button
            onClick={handleDownload}
            disabled={loading}
            variant="outline"
            size="sm"
            className="mt-4 w-full gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Generating…
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" />
                Download sample PDF
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
            <FileSpreadsheet className="h-5 w-5" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-foreground">
            Expected output format
          </h3>
          <p className="mt-1 flex-1 text-xs leading-relaxed text-muted-foreground">
            Extract Studio produces an Excel with columns: Date, Description,
            Debit, Credit, Balance, and a confidence score per row.
          </p>
          <div className="mt-4 rounded-lg border border-border bg-muted/50 p-2 text-[10px] font-mono text-muted-foreground">
            <div className="font-bold text-foreground">date | description | debit | credit | balance</div>
            <div>01-Nov | Opening Balance | — | — | 5,000.00</div>
            <div>03-Nov | Grocery Store LLC | 125.50 | — | 4,874.50</div>
            <div>05-Nov | Salary Credit | — | 3,500.00 | 8,374.50</div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <p className="sm:col-span-2 text-center text-xs text-destructive">
          Error: {error}. Try refreshing the page.
        </p>
      )}
    </div>
  );
}