"use client";
import { FilePlus2, GripVertical, Plus, RotateCw, Trash2, X } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useEditor } from "./context";
import type { PageItem } from "./types";
import { PdfThumbnail } from "../workspace/pdf-thumbnail";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export function PagesPanel({ onClose }: { onClose?: () => void }) {
  const { pages, selectedPageId, selectPage, addBlankPage, addPdfFile, deleteSelected, rotateSelected, reorderPages, showToast } = useEditor();
  const [addOpen, setAddOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) await addPdfFile(file);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      reorderPages(pages.findIndex((p) => p.id === active.id), pages.findIndex((p) => p.id === over.id));
    }
  };

  return (
    <aside className="flex h-full w-full flex-col bg-card">
      {/* Header */}
      <div className="flex h-12 items-center justify-between border-b border-border px-3 shrink-0">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Pages ({pages.length})
        </span>
        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              onClick={() => setAddOpen((o) => !o)}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-primary transition-colors hover:bg-accent"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
            {addOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setAddOpen(false)} />
                <div className="absolute right-0 top-full z-30 mt-1 w-44 overflow-hidden rounded-xl border border-border bg-popover p-1 shadow-xl animate-in fade-in slide-in-from-top-1">
                  <button
                    onClick={async () => { setAddOpen(false); await addBlankPage(); onClose?.(); }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium hover:bg-accent"
                  >
                    <Plus className="h-3.5 w-3.5" /> Blank Page
                  </button>
                  <button
                    onClick={() => { setAddOpen(false); fileInputRef.current?.click(); }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium hover:bg-accent"
                  >
                    <FilePlus2 className="h-3.5 w-3.5" /> From File
                  </button>
                </div>
              </>
            )}
            <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" className="hidden" onChange={handleFilePick} />
          </div>
          
          {/* Close Button for Mobile */}
          {onClose && (
            <button onClick={onClose} className="p-1 rounded-md text-muted-foreground hover:bg-muted md:hidden">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Page List */}
      <div className="flex-1 overflow-y-auto p-2">
        {pages.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-3 py-10 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
              <FilePlus2 className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-xs font-medium text-foreground">No pages yet</p>
            <p className="text-[11px] text-muted-foreground">Add a blank page or import a PDF.</p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <FilePlus2 className="h-3 w-3" /> Import PDF
            </button>
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={pages.map((p) => p.id)} strategy={verticalListSortingStrategy}>
              <div className="flex flex-col gap-1.5">
                {pages.map((page, idx) => (
                  <SortablePageThumbnail
                    key={page.id}
                    page={page}
                    index={idx}
                    selected={page.id === selectedPageId}
                    onSelect={() => {
                      selectPage(page.id);
                      // Auto close on mobile after selecting a page
                      if (window.innerWidth < 768) onClose?.();
                    }}
                    onRotate={() => { selectPage(page.id); rotateSelected(90); showToast({ kind: "success", message: "Page rotated" }); }}
                    onDelete={() => { selectPage(page.id); deleteSelected(); }}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </aside>
  );
}

function SortablePageThumbnail({ page, index, selected, onSelect, onRotate, onDelete }: { page: PageItem; index: number; selected: boolean; onSelect: () => void; onRotate: () => void; onDelete: () => void; }) {
  const [hover, setHover] = useState(false);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: page.id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 1,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={cn(
        "group flex cursor-pointer items-center gap-2 rounded-lg border p-1.5 transition-all",
        selected ? "border-primary bg-accent ring-1 ring-primary/30" : "border-transparent hover:border-border hover:bg-muted",
        isDragging && "shadow-xl bg-white ring-2 ring-primary border-transparent scale-[1.02]"
      )}
    >
      <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-1">
        <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground/60 hover:text-primary transition-colors" />
      </div>
      
      <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded border border-border bg-white flex items-center justify-center">
        {page.file ? (
          <PdfThumbnail file={page.file} pageIndex={page.pageIndex} />
        ) : (
          <span className="text-[10px] text-gray-400">Blank</span>
        )}
        <div className="absolute bottom-0.5 right-1 rounded-sm bg-foreground/80 px-1 text-[9px] font-semibold text-background">
          {index + 1}
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <div className="truncate text-[11px] font-medium text-foreground">
          {page?.file?.name ?? "Blank Page"}
        </div>
        <div className="text-[10px] text-muted-foreground">
          Page {typeof page?.pageIndex === "number" ? page.pageIndex + 1 : index + 1}
        </div>
      </div>

      {hover && !isDragging && (
        <div className="flex flex-col gap-0.5">
          <button onClick={(e) => { e.stopPropagation(); onRotate(); }} title="Rotate 90°" className="rounded p-0.5 text-muted-foreground hover:bg-background hover:text-foreground">
            <RotateCw className="h-3 w-3" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); onDelete(); }} title="Delete" className="rounded p-0.5 text-muted-foreground hover:bg-background hover:text-destructive">
            <Trash2 className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}