import { Wrench, Combine, Sparkles, ChevronRight, GripVertical, Trash2, RotateCw, FilePlus, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ToolButton } from "./tool-button";
import { PageItem } from "@/lib/pdf-utils";

export function RightSidebar({
  showRight, pages, selectedPageId, deletePage, handleProcess, status
}: {
  showRight: boolean, pages: PageItem[], selectedPageId: string | null, deletePage: (id: string) => void, handleProcess: () => void, status: string
}) {
  return (
    <aside className={cn(
      "shrink-0 border-l border-gray-200 bg-white flex flex-col transition-all duration-300 ease-in-out z-20",
      showRight ? "w-[280px]" : "w-0 overflow-hidden border-l-0"
    )}>
      <div className="flex h-12 items-center px-4 border-b border-gray-200/60">
        <span className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-2">
          <Wrench className="h-3.5 w-3.5" /> Tools
        </span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-8">
        <div className="rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-4 shadow-sm relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4 opacity-5"><Combine className="w-16 h-16" /></div>
           <h3 className="text-sm font-bold text-gray-900 mb-1 flex items-center gap-2">
             <Sparkles className="h-4 w-4 text-blue-600" /> Merge PDF
           </h3>
           <p className="text-[11px] text-gray-500 mb-4 leading-relaxed relative z-10">
             Combine all {pages.length} pages into a single, perfectly ordered PDF document.
           </p>
           <button 
            onClick={handleProcess}
            disabled={status === "processing"}
            className="w-full inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-all z-10 relative disabled:opacity-50"
           >
             {status === "processing" ? "Processing..." : "Merge Now"} <ChevronRight className="h-4 w-4" />
           </button>
        </div>

        <div>
          <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-3">Organize</h4>
          <div className="space-y-1">
            <ToolButton icon={<GripVertical className="h-4 w-4" />} label="Reorder Pages" active />
            <ToolButton icon={<Trash2 className="h-4 w-4" />} label="Delete Selected" onClick={() => selectedPageId && deletePage(selectedPageId)} />
          </div>
        </div>
        
        <div>
          <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-3">Edit & Modify</h4>
          <div className="space-y-1">
            <ToolButton icon={<RotateCw className="h-4 w-4" />} label="Rotate Page" onClick={() => alert("Rotation coming in Phase 3!")} />
            <ToolButton icon={<FilePlus className="h-4 w-4" />} label="Insert Blank Page" onClick={() => alert("Insert feature coming in Phase 3!")} />
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
           <p className="text-[10px] text-gray-400 text-center flex items-center justify-center gap-1">
             <CheckCircle2 className="h-3 w-3 text-green-500" /> 100% Local Processing
           </p>
        </div>
      </div>
    </aside>
  );
}