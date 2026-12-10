"use client";

import { useState } from "react";
import { mergePagesToPdf, PageItem } from "@/lib/pdf-utils";
import { Header } from "@/components/workspace/header";
import { EmptyState } from "@/components/workspace/empty-state";
import { LeftSidebar } from "@/components/workspace/left-sidebar";
import { CenterCanvas } from "@/components/workspace/center-canvas";
import { RightSidebar } from "@/components/workspace/right-sidebar";
import {
  KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";

export function WorkspaceClient() {
  const [pages, setPages] = useState<PageItem[]>([]);
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "processing" | "success" | "error">("idle");
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  
  const [showLeft, setShowLeft] = useState(true);
  const [showRight, setShowRight] = useState(true);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleFiles = async (newFiles: FileList | File[]) => {
    setStatus("idle");
    const newPages: PageItem[] = [];

    for (const file of Array.from(newFiles)) {
      if (file.type === "application/pdf") {
        try {
          const { PDFDocument } = await import("pdf-lib");
          const buf = await file.arrayBuffer();
          const pdf = await PDFDocument.load(buf, { ignoreEncryption: true });
          const count = pdf.getPageCount();
          
          for (let i = 0; i < count; i++) {
            newPages.push({
              id: `${file.name}-${file.size}-${i}-${Math.random().toString(36).substring(7)}`,
              file, pageIndex: i, type: "pdf",
            });
          }
        } catch (e) { console.error("Invalid PDF", file.name); }
      } else if (file.type.startsWith("image/")) {
        newPages.push({
          id: `${file.name}-${file.size}-${Math.random().toString(36).substring(7)}`,
          file, pageIndex: 0, type: "image",
        });
      }
    }
    
    setPages((prev) => {
      const updated = [...prev, ...newPages];
      if (!selectedPageId && updated.length > 0) setSelectedPageId(updated[0].id);
      return updated;
    });
  };

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setPages((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const deletePage = (id: string) => {
    setPages((p) => {
      const filtered = p.filter((x) => x.id !== id);
      if (selectedPageId === id) {
        setSelectedPageId(filtered.length > 0 ? filtered[0].id : null);
      }
      return filtered;
    });
  };

  const handleProcess = async () => {
    if (pages.length === 0) return;
    setStatus("processing");
    setErrorMsg("");

    try {
      const mergedPdfBytes = await mergePagesToPdf(pages);
      const blob = new Blob([mergedPdfBytes as unknown as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `docuory-export-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setStatus("success");
      setTimeout(() => setStatus("idle"), 4000);
    } catch (err) {
      setErrorMsg("Failed to process files. Ensure they are not corrupted.");
      setStatus("error");
    }
  };

  const selectedPage = pages.find(p => p.id === selectedPageId);

  if (pages.length === 0) {
    return <EmptyState handleFiles={handleFiles} isDragging={isDragging} setIsDragging={setIsDragging} />;
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-white font-sans text-gray-900">
      <Header 
        showLeft={showLeft} setShowLeft={setShowLeft} 
        showRight={showRight} setShowRight={setShowRight} 
        handleProcess={handleProcess} status={status} 
      />

      <div className="flex flex-1 overflow-hidden">
        <LeftSidebar 
          showLeft={showLeft} pages={pages} selectedPageId={selectedPageId} 
          setSelectedPageId={setSelectedPageId} deletePage={deletePage} 
          handleFiles={handleFiles} onDragEnd={onDragEnd} sensors={sensors} 
        />
        
        <CenterCanvas 
          selectedPage={selectedPage} status={status} errorMsg={errorMsg} 
          pages={pages} selectedPageId={selectedPageId} 
        />

        <RightSidebar 
          showRight={showRight} pages={pages} selectedPageId={selectedPageId} 
          deletePage={deletePage} handleProcess={handleProcess} status={status} 
        />
      </div>
    </div>
  );
}