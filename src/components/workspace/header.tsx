import Link from "next/link";
import { ArrowLeft, Layers, Wrench, Download, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function Header({ 
  showLeft, setShowLeft, showRight, setShowRight, handleProcess, status 
}: { 
  showLeft: boolean, setShowLeft: (v: boolean) => void, showRight: boolean, setShowRight: (v: boolean) => void, handleProcess: () => void, status: string 
}) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4 z-30">
      <div className="flex items-center gap-4">
        <Link href="/" className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-md transition-colors">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="h-4 w-px bg-gray-200" />
        <div className="flex items-center gap-2">
           <div className="flex h-6 w-6 items-center justify-center rounded bg-blue-600 text-[10px] font-bold text-white shadow-sm">D</div>
           <span className="font-semibold text-sm tracking-tight">Docuory Studio</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center bg-gray-100 rounded-lg p-1 mr-2">
          <button onClick={() => setShowLeft(!showLeft)} className={cn("p-1.5 rounded-md transition-all", showLeft ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700")} title="Toggle Pages Panel">
            <Layers className="h-4 w-4" />
          </button>
          <button onClick={() => setShowRight(!showRight)} className={cn("p-1.5 rounded-md transition-all", showRight ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700")} title="Toggle Tools Panel">
            <Wrench className="h-4 w-4" />
          </button>
        </div>

        <button
          onClick={handleProcess}
          disabled={status === "processing"}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {status === "processing" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          Export PDF
        </button>
      </div>
    </header>
  );
}