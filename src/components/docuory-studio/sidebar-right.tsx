"use client";
import {
  FileSignature, Layers, RotateCw, Scissors, Trash2, Type, Droplets,
  Plus, FilePlus2, Image as ImageIcon, Square, Circle, Minus, StickyNote, X
} from "lucide-react";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { useEditor } from "./context";
import { Section, SectionItem, PrimaryButton } from "./primitives";

export function ToolsPanel({ onClose }: { onClose?: () => void }) {
  const { pages, selectedPageId, openDialog, deleteSelected, rotateSelected, addBlankPage, addPdfFile, mode, setMode, addOverlay, showToast } = useEditor();
  const fileRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLInputElement>(null);

  // Utility function to close sidebar on mobile after action
  const handleAction = (callback: () => void) => {
    callback();
    if (onClose && window.innerWidth < 768) onClose();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !selectedPageId) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      const img = new Image();
      img.onload = () => {
        const maxW = 200;
        const ratio = img.height / img.width;
        addOverlay({ type: "image", pageId: selectedPageId, x: 50, y: 50, width: maxW, height: maxW * ratio, dataUrl, z: 1 });
        showToast({ kind: "success", message: "Image added" });
        if (onClose && window.innerWidth < 768) onClose();
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const addShape = (type: "rect" | "circle" | "line") => {
    if (!selectedPageId) return;
    addOverlay({ type: "shape", pageId: selectedPageId, x: 100, y: 100, width: 100, height: 100, shapeType: type, strokeColor: "#000000", fillColor: "transparent", strokeWidth: 2, z: 1 });
    showToast({ kind: "success", message: "Shape added" });
    if (onClose && window.innerWidth < 768) onClose();
  };

  const addNote = () => {
    if (!selectedPageId) return;
    addOverlay({ type: "note", pageId: selectedPageId, x: 100, y: 100, text: "", fontSize: 12, color: "#000000", bgColor: "#FEF08A", width: 150, z: 1 });
    showToast({ kind: "success", message: "Note added" });
    if (onClose && window.innerWidth < 768) onClose();
  };

  return (
    <aside className="flex h-full w-full flex-col bg-card">
      {/* Header */}
      <div className="flex h-12 items-center justify-between border-b border-border px-3 shrink-0">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Tools
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-semibold text-success">
            <span className="h-1.5 w-1.5 rounded-full bg-success" /> Local
          </span>
          
          {/* Close Button for Mobile */}
          {onClose && (
            <button onClick={onClose} className="p-1 rounded-md text-muted-foreground hover:bg-muted md:hidden">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-10">
        {/* Mode Selector */}
        <div className="flex gap-1 border-b border-border p-2 shrink-0">
          {(["view", "text", "sign", "annotate"] as const).map((m) => (
            <button
              key={m}
              onClick={() => handleAction(() => setMode(m))}
              className={cn(
                "flex-1 rounded-lg px-2 py-1.5 text-[11px] font-semibold capitalize transition-colors",
                mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"
              )}
            >
              {m === "text" ? "Text" : m === "sign" ? "Sign" : m === "view" ? "View" : "Mark"}
            </button>
          ))}
        </div>

        {/* Merge Action Card */}
        <div className="p-3">
          <div className="rounded-xl border border-primary/20 bg-gradient-to-br from-primary/5 via-card to-brand-teal/5 p-4">
            <div className="mb-1 flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold text-foreground">Merge PDF</span>
            </div>
            <p className="mb-3 text-[11px] text-muted-foreground">
              Combine {pages.length} page{pages.length === 1 ? "" : "s"} into one PDF.
            </p>
            <PrimaryButton className="w-full justify-center" onClick={() => openDialog("merge")}>
              Merge Now ›
            </PrimaryButton>
          </div>
        </div>

        {/* Tool Sections */}
        <Section title="Add Elements">
          <SectionItem icon={Plus} label="Blank Page" onClick={() => { void addBlankPage(); if (onClose && window.innerWidth < 768) onClose(); }} />
          <SectionItem icon={FilePlus2} label="Import PDF" onClick={() => fileRef.current?.click()} />
          <input ref={fileRef} type="file" accept="application/pdf,.pdf" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) await addPdfFile(f); }} />
          
          <SectionItem icon={ImageIcon} label="Add Image" onClick={() => imgRef.current?.click()} />
          <input ref={imgRef} type="file" accept="image/png, image/jpeg" className="hidden" onChange={handleImageUpload} />
          
          <SectionItem icon={StickyNote} label="Add Note" onClick={addNote} />
        </Section>

        <Section title="Shapes">
          <SectionItem icon={Square} label="Rectangle" onClick={() => addShape("rect")} />
          <SectionItem icon={Circle} label="Circle" onClick={() => addShape("circle")} />
          <SectionItem icon={Minus} label="Line" onClick={() => addShape("line")} />
        </Section>

        <Section title="Edit & Modify">
          <SectionItem icon={Type} label="Add Text" onClick={() => handleAction(() => setMode("text"))} />
          <SectionItem icon={FileSignature} label="Add Signature" onClick={() => openDialog("signature")} />
          <SectionItem icon={RotateCw} label="Rotate Page" onClick={() => rotateSelected(90)} disabled={!selectedPageId} />
        </Section>

        <Section title="Organize">
          <SectionItem icon={Trash2} label="Delete Selected" onClick={deleteSelected} danger disabled={!selectedPageId} />
          <SectionItem icon={Scissors} label="Split / Extract" onClick={() => openDialog("split")} />
        </Section>

        <Section title="Branding">
          <SectionItem icon={Droplets} label="Watermark" onClick={() => openDialog("watermark")} />
        </Section>
      </div>
    </aside>
  );
}