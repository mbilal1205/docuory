import { FilePlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { DndContext, closestCenter, DragEndEvent, SensorDescriptor, SensorOptions } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { SidebarThumbnail } from "./sidebar-thumbnail";
import { PageItem } from "@/lib/pdf-utils";

export function LeftSidebar({
  showLeft, pages, selectedPageId, setSelectedPageId, deletePage, handleFiles, onDragEnd, sensors
}: {
  showLeft: boolean, pages: PageItem[], selectedPageId: string | null, setSelectedPageId: (id: string) => void, deletePage: (id: string) => void, handleFiles: (files: FileList) => void, onDragEnd: (e: DragEndEvent) => void, sensors: SensorDescriptor<SensorOptions>[]
}) {
  return (
    <aside className={cn(
      "shrink-0 border-r border-gray-200 bg-[#F8FAFC] flex flex-col transition-all duration-300 ease-in-out z-20",
      showLeft ? "w-[280px]" : "w-0 overflow-hidden border-r-0"
    )}>
      <div className="flex h-12 items-center justify-between border-b border-gray-200/60 px-4 bg-white/50 backdrop-blur-sm">
        <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Pages ({pages.length})</span>
        <button onClick={() => document.getElementById('add-more')?.click()} className="text-blue-600 hover:text-blue-700 text-xs font-semibold flex items-center gap-1">
          <FilePlus className="h-3.5 w-3.5" /> Add
        </button>
        <input id="add-more" type="file" multiple accept=".pdf,image/jpeg,image/png" onChange={(e) => e.target.files && handleFiles(e.target.files)} className="hidden" />
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={pages.map((p) => p.id)} strategy={verticalListSortingStrategy}>
            {pages.map((page) => (
              <SidebarThumbnail 
                key={page.id} 
                item={page} 
                isActive={selectedPageId === page.id}
                onClick={() => setSelectedPageId(page.id)}
                onDelete={deletePage} 
              />
            ))}
          </SortableContext>
        </DndContext>
      </div>
    </aside>
  );
}