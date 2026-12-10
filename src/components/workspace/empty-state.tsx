import Link from "next/link";
import { ArrowLeft, UploadCloud, FileText, FilePlus } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({ 
  handleFiles, isDragging, setIsDragging 
}: { 
  handleFiles: (files: FileList | File[]) => void, isDragging: boolean, setIsDragging: (v: boolean) => void 
}) {
  return (
    <div className="flex flex-col h-screen bg-[#F8FAFC]">
      <header className="flex h-16 shrink-0 items-center px-6 border-b border-gray-200 bg-white">
        <Link href="/" className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="h-5 w-px bg-gray-300 mx-4" />
        <span className="font-semibold text-gray-900 tracking-tight">Docuory Workspace</span>
      </header>
      
      <div className="flex-1 flex items-center justify-center p-6">
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
          onDrop={(e) => { e.preventDefault(); setIsDragging(false); if(e.dataTransfer.files.length) handleFiles(e.dataTransfer.files); }}
          className={cn(
            "relative flex flex-col items-center justify-center max-w-2xl w-full rounded-3xl border-2 border-dashed p-20 transition-all duration-300 ease-out bg-white",
            isDragging ? "border-blue-500 bg-blue-50/50 scale-[1.02] shadow-xl shadow-blue-500/10" : "border-gray-300 hover:border-gray-400 hover:bg-gray-50/50"
          )}
        >
          <input type="file" multiple accept=".pdf,image/jpeg,image/png" onChange={(e) => e.target.files && handleFiles(e.target.files)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" title="" />
          
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 mb-6 shadow-sm">
            <UploadCloud className="h-10 w-10" />
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload your documents</h2>
          <p className="text-gray-500 text-center max-w-sm">
            Drag and drop your PDFs or images here, or click to browse. Everything is processed locally.
          </p>
          
          <div className="mt-8 flex items-center gap-4 text-xs font-medium text-gray-400">
            <span className="flex items-center gap-1"><FileText className="h-4 w-4" /> PDF</span>
            <span className="flex items-center gap-1"><FilePlus className="h-4 w-4" /> JPG / PNG</span>
          </div>
        </div>
      </div>
    </div>
  );
}