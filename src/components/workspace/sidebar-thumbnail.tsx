import { X, GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";
import { PdfThumbnail } from "@/components/workspace/pdf-thumbnail";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { PageItem } from "@/lib/pdf-utils";

export function SidebarThumbnail({ item, isActive, onClick, onDelete }: { item: PageItem, isActive: boolean, onClick: () => void, onDelete: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onClick}
      className={cn(
        "group relative flex items-center gap-3 rounded-xl border p-2 cursor-pointer transition-all duration-200",
        isActive ? "border-primary bg-primary/5 shadow-sm ring-1 ring-primary/20" : "border-transparent hover:bg-gray-100 hover:border-gray-200",
        isDragging && "opacity-50 shadow-xl scale-[1.02] bg-white border-primary"
      )}
    >
      <div {...attributes} {...listeners} className="cursor-grab text-gray-400 hover:text-gray-700 p-1">
        <GripVertical className="h-4 w-4" />
      </div>
      <div className={cn("h-14 w-11 shrink-0 overflow-hidden rounded border border-gray-200 bg-white", isActive && "border-primary/30")}>
        {item.type === "pdf" ? (
          <PdfThumbnail file={item.file} pageIndex={item.pageIndex} />
        ) : (
          <img src={URL.createObjectURL(item.file)} alt="preview" className="h-full w-full object-cover" />
        )}
      </div>
      <div className="flex flex-1 flex-col overflow-hidden">
        <span className={cn("truncate text-xs font-semibold", isActive ? "text-primary" : "text-gray-700")}>
          {item.file.name}
        </span>
        <span className="text-[10px] text-gray-500 font-medium">Page {item.pageIndex + 1}</span>
      </div>
      <button onClick={(e) => { e.stopPropagation(); onDelete(item.id); }} className="absolute right-2 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all bg-white/80 p-1 rounded-md">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}