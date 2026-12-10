"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type {
  Overlay,
  TextOverlay,
  ImageOverlay,
  FontFamily,
  ShapeOverlay,
  NoteOverlay,
} from "./types";

const FONT_CSS: Record<FontFamily, string> = {
  sans: "Inter, system-ui, sans-serif",
  serif: "Georgia, serif",
  mono: "'Courier New', monospace",
};

type Props = {
  overlay: Overlay;
  zoom: number;
  selected: boolean;
  onSelect: () => void;
  onUpdate: (patch: Partial<Overlay>) => void;
  onDelete: () => void;
};

export function OverlayItem({
  overlay,
  zoom,
  selected,
  onSelect,
  onUpdate,
  onDelete,
}: Props) {
  const [editing, setEditing] = useState<boolean>(
    (overlay.type === "text" || overlay.type === "note") && !overlay.text,
  );
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (
      editing &&
      (overlay.type === "text" || overlay.type === "note") &&
      taRef.current
    ) {
      const ta = taRef.current;
      ta.style.height = "auto";
      ta.style.height = `${ta.scrollHeight}px`;
      setTimeout(() => {
        if (taRef.current) {
          taRef.current.focus();
          taRef.current.setSelectionRange(ta.value.length, ta.value.length);
        }
      }, 50);
    }
  }, [
    editing,
    overlay.type === "text"
      ? overlay.text
      : overlay.type === "note"
        ? overlay.text
        : "",
  ]);

  const startDrag = (e: React.PointerEvent) => {
    if (editing) return;
    e.stopPropagation();
    onSelect();
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = overlay.x;
    const origY = overlay.y;
    const onMove = (ev: PointerEvent) =>
      onUpdate({
        x: Math.max(0, origX + (ev.clientX - startX) / zoom),
        y: Math.max(0, origY + (ev.clientY - startY) / zoom),
      });
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const startResize = (e: React.PointerEvent) => {
    e.stopPropagation();
    onSelect();
    const startX = e.clientX;
    const startY = e.clientY;
    if (overlay.type === "text" || overlay.type === "note") {
      const origWidth = overlay.width || 200;
      const onMove = (ev: PointerEvent) =>
        onUpdate({
          width: Math.max(50, origWidth + (ev.clientX - startX) / zoom),
        });
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      return;
    }
    const orig = overlay as ImageOverlay | ShapeOverlay;
    const aspect = orig.height / orig.width;
    const onMove = (ev: PointerEvent) => {
      const newW = Math.max(20, orig.width + (ev.clientX - startX) / zoom);
      onUpdate({ width: newW, height: newW * aspect });
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const handleBlur = () => setEditing(false);
  const baseStyle: React.CSSProperties = {
    position: "absolute",
    left: overlay.x * zoom,
    top: overlay.y * zoom,
    zIndex: (overlay.z ?? 1) + 10,
    cursor: editing ? "text" : "move",
    userSelect: editing ? "text" : "none",
    touchAction: "none",
  };
  const selectionRing =
    selected && !editing
      ? "outline outline-[1.5px] outline-primary ring-4 ring-primary/10 rounded-[2px]"
      : "";

  if (overlay.type === "text" || overlay.type === "note") {
    const isNote = overlay.type === "note";
    const textStyle: React.CSSProperties = {
      fontSize: overlay.fontSize * zoom,
      color: overlay.color,
      fontWeight: overlay.bold ? 700 : 400,
      fontStyle: overlay.italic ? "italic" : "normal",
      textDecoration: overlay.underline ? "underline" : "none",
      fontFamily: FONT_CSS[overlay.fontFamily ?? "sans"],
      lineHeight: overlay.lineHeight ?? 1.2,
      textAlign: overlay.align ?? "left",
      width: overlay.width
        ? overlay.width * zoom
        : isNote
          ? 150 * zoom
          : "auto",
      whiteSpace: "pre-wrap",
      wordBreak: "break-word",
      minWidth: 20,
      minHeight: overlay.fontSize * zoom * (overlay.lineHeight ?? 1.2),
      backgroundColor: isNote
        ? (overlay as NoteOverlay).bgColor
        : "transparent",
      padding: isNote ? `${4 * zoom}px` : "0",
      borderRadius: isNote ? "4px" : "0",
    };
    return (
      <div
        style={baseStyle}
        onPointerDown={startDrag}
        onDoubleClick={(e) => {
          e.stopPropagation();
          setEditing(true);
        }}
        className={cn("group", selectionRing)}
      >
        {editing ? (
          <textarea
            ref={taRef}
            value={overlay.text}
            onChange={(e) => onUpdate({ text: e.target.value })}
            onBlur={handleBlur}
            onKeyDown={(e) => {
              if (e.key === "Escape") e.currentTarget.blur();
            }}
            onPointerDown={(e) => e.stopPropagation()}
            style={textStyle}
            className="resize-none overflow-hidden border border-primary bg-white/90 p-1 m-0 block outline-none rounded-sm shadow-sm"
          />
        ) : (
          <div style={textStyle} className="pointer-events-none drop-shadow-sm">
            {overlay.text || (
              <span className="italic opacity-50 text-[14px]">
                Double-click to edit
              </span>
            )}
          </div>
        )}
        {selected && !editing && (
          <div
            onPointerDown={startResize}
            className="absolute top-1/2 -right-2 h-4 w-4 -translate-y-1/2 cursor-ew-resize rounded-full border-2 border-white bg-primary shadow-md hover:scale-125 transition-transform"
          />
        )}
      </div>
    );
  }

  if (overlay.type === "shape") {
    const { shapeType, strokeColor, fillColor, strokeWidth, width, height } =
      overlay;
    return (
      <div
        style={{ ...baseStyle, width: width * zoom, height: height * zoom }}
        onPointerDown={startDrag}
        className={cn("group", selectionRing)}
      >
        {shapeType === "rect" && (
          <div
            className="w-full h-full"
            style={{
              border: `${strokeWidth ?? 1}px solid ${strokeColor || "black"}`,
              backgroundColor: fillColor || "transparent",
            }}
          />
        )}
        {shapeType === "circle" && (
          <div
            className="w-full h-full rounded-full"
            style={{
              border: `${strokeWidth ?? 1}px solid ${strokeColor || "black"}`,
              backgroundColor: fillColor || "transparent",
            }}
          />
        )}
        {shapeType === "line" && (
          <div className="w-full h-full flex items-center justify-center">
            <div
              className="w-full h-0 border-t"
              style={{
                borderTopWidth: strokeWidth ?? 1,
                borderTopColor: strokeColor || "black",
              }}
            />
          </div>
        )}
        {selected && (
          <div
            onPointerDown={startResize}
            className="absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 cursor-nwse-resize rounded-full border-2 border-white bg-primary shadow-md hover:scale-125 transition-transform"
          />
        )}
      </div>
    );
  }

  const img = overlay as ImageOverlay;
  return (
    <div
      style={{
        ...baseStyle,
        width: img.width * zoom,
        height: img.height * zoom,
      }}
      onPointerDown={startDrag}
      className={cn("group", selectionRing)}
    >
      <img
        src={img.dataUrl}
        alt="overlay"
        draggable={false}
        className="h-full w-full object-contain"
      />
      {selected && (
        <div
          onPointerDown={startResize}
          className="absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 cursor-nwse-resize rounded-full border-2 border-white bg-primary shadow-md hover:scale-125 transition-transform"
        />
      )}
    </div>
  );
}
