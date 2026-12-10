"use client";
import { useRef, useState } from "react";
import { Trash2, Check } from "lucide-react";
import { useEditor } from "./context";
import { Modal, PrimaryButton, GhostButton } from "./primitives";
import {
  downloadBytes,
  parseRanges,
  splitByIndices,
} from "@/lib/pdf-operations";
import { PDFDocument } from "pdf-lib";

export function DialogHost() {
  return (
    <>
      <WatermarkDialog />
      <SignatureDialog />
      <MergeDialog />
      <SplitDialog />
      <FindReplaceDialog />
      <PageSetupDialog />
    </>
  );
}

function WatermarkDialog() {
  const { dialog, closeDialog, watermark, setWatermark, showToast } =
    useEditor();
  const [text, setText] = useState(watermark.text);
  const [opacity, setOpacity] = useState(watermark.opacity);
  const [rotation, setRotation] = useState(watermark.rotation);
  const apply = () => {
    setWatermark({ text, opacity, rotation, enabled: !!text.trim() });
    showToast({
      kind: "success",
      message: text.trim() ? "Watermark applied" : "Watermark removed",
    });
    closeDialog();
  };
  return (
    <Modal
      open={dialog === "watermark"}
      onClose={closeDialog}
      title="Watermark"
      description="Overlay text on every page."
      footer={
        <>
          <GhostButton
            onClick={() => {
              setWatermark({ ...watermark, enabled: false, text: "" });
              closeDialog();
            }}
          >
            Remove
          </GhostButton>
          <PrimaryButton onClick={apply}>Apply</PrimaryButton>
        </>
      }
    >
      <div className="space-y-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="CONFIDENTIAL"
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Opacity — {Math.round(opacity * 100)}%
          </label>
          <input
            type="range"
            min="0.02"
            max="0.5"
            step="0.01"
            value={opacity}
            onChange={(e) => setOpacity(+e.target.value)}
            className="w-full accent-primary"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-muted-foreground">
            Rotation — {rotation}°
          </label>
          <input
            type="range"
            min="-90"
            max="90"
            step="5"
            value={rotation}
            onChange={(e) => setRotation(+e.target.value)}
            className="w-full accent-primary"
          />
        </div>
      </div>
    </Modal>
  );
}

function SignatureDialog() {
  const { dialog, closeDialog, selectedPageId, addOverlay, showToast } =
    useEditor();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [hasDrawing, setHasDrawing] = useState(false);
  const start = (e: React.PointerEvent) => {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    const ctx = c.getContext("2d")!;
    ctx.beginPath();
    ctx.moveTo(e.clientX - r.left, e.clientY - r.top);
    setDrawing(true);
    setHasDrawing(true);
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing) return;
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    const ctx = c.getContext("2d")!;
    ctx.lineTo(e.clientX - r.left, e.clientY - r.top);
    ctx.strokeStyle = "#0B1220";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.stroke();
  };
  const end = () => setDrawing(false);
  const clear = () => {
    const ctx = canvasRef.current?.getContext("2d");
    ctx?.clearRect(0, 0, 520, 160);
    setHasDrawing(false);
  };
  const save = () => {
    if (!hasDrawing || !selectedPageId) {
      showToast({ kind: "error", message: "Draw something first" });
      return;
    }
    const dataUrl = canvasRef.current!.toDataURL("image/png");
    addOverlay({
      type: "image",
      pageId: selectedPageId,
      x: 60,
      y: 60,
      width: 200,
      height: 62,
      dataUrl,
      z: 1,
    });
    showToast({ kind: "success", message: "Signature placed" });
    clear();
    closeDialog();
  };
  return (
    <Modal
      open={dialog === "signature"}
      onClose={closeDialog}
      title="Add Signature"
      description="Draw with mouse or touch."
      size="lg"
      footer={
        <>
          <GhostButton onClick={closeDialog}>Cancel</GhostButton>
          <PrimaryButton onClick={save} disabled={!hasDrawing}>
            <Check className="h-4 w-4" /> Add to Page
          </PrimaryButton>
        </>
      }
    >
      <div className="rounded-xl border-2 border-dashed border-border bg-white">
        <canvas
          ref={canvasRef}
          width={520}
          height={160}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerLeave={end}
          className="h-40 w-full cursor-crosshair touch-none"
        />
      </div>
      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
        <span>Draw above</span>
        <button
          onClick={clear}
          className="inline-flex items-center gap-1 rounded px-2 py-1 hover:bg-muted"
        >
          <Trash2 className="h-3 w-3" /> Clear
        </button>
      </div>
    </Modal>
  );
}

function MergeDialog() {
  const { dialog, closeDialog, pages, overlays, watermark, exportPdf } =
    useEditor();
  return (
    <Modal
      open={dialog === "merge"}
      onClose={closeDialog}
      title="Merge PDF"
      description={`Combine all ${pages.length} pages.`}
      footer={
        <>
          <GhostButton onClick={closeDialog}>Cancel</GhostButton>
          <PrimaryButton
            onClick={async () => {
              await exportPdf("docuory-merged.pdf");
              closeDialog();
            }}
          >
            Download Merged
          </PrimaryButton>
        </>
      }
    >
      <div className="rounded-lg border border-border p-2 text-xs text-muted-foreground">
        <p>
          Includes: {pages.length} pages · {overlays.length} overlays ·{" "}
          {watermark.enabled ? "watermark" : "no watermark"}
        </p>
      </div>
    </Modal>
  );
}

function SplitDialog() {
  const { dialog, closeDialog, selectedPage, showToast, overlays, watermark } =
    useEditor();
  const [ranges, setRanges] = useState("1");
  return (
    <Modal
      open={dialog === "split"}
      onClose={closeDialog}
      title="Extract / Split"
      description="Download a subset."
      footer={
        <>
          <GhostButton onClick={closeDialog}>Cancel</GhostButton>
          <PrimaryButton
            onClick={async () => {
              if (!selectedPage) return;
              try {
                const src = await PDFDocument.load(
                  await selectedPage.file.arrayBuffer(),
                );
                const parts = parseRanges(ranges, src.getPageCount());
                for (let i = 0; i < parts.length; i++) {
                  const bytes = await splitByIndices(
                    selectedPage,
                    parts[i],
                    overlays,
                    watermark,
                  );
                  downloadBytes(bytes, `split-${i + 1}.pdf`);
                }
                showToast({
                  kind: "success",
                  message: `${parts.length} files downloaded`,
                });
                closeDialog();
              } catch {
                showToast({ kind: "error", message: "Split failed" });
              }
            }}
          >
            Extract
          </PrimaryButton>
        </>
      }
    >
      <input
        value={ranges}
        onChange={(e) => setRanges(e.target.value)}
        placeholder="1-3, 5, 7-9"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
      />
    </Modal>
  );
}

function FindReplaceDialog() {
  const { dialog, closeDialog } = useEditor();
  const [find, setFind] = useState("");
  return (
    <Modal
      open={dialog === "findReplace"}
      onClose={closeDialog}
      title="Find"
      footer={<GhostButton onClick={closeDialog}>Close</GhostButton>}
    >
      <input
        value={find}
        onChange={(e) => setFind(e.target.value)}
        placeholder="Search text..."
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
      />
      <p className="mt-2 text-xs text-muted-foreground">
        Tip: Use browser Ctrl+F for now.
      </p>
    </Modal>
  );
}

function PageSetupDialog() {
  const { dialog, closeDialog, pageSetup, setPageSetup } = useEditor();
  return (
    <Modal
      open={dialog === "pageSetup"}
      onClose={closeDialog}
      title="Page Setup"
      footer={
        <>
          <GhostButton onClick={closeDialog}>Cancel</GhostButton>
          <PrimaryButton onClick={closeDialog}>Save</PrimaryButton>
        </>
      }
    >
      <div className="space-y-3">
        <select
          value={pageSetup.size}
          onChange={(e) =>
            setPageSetup({ ...pageSetup, size: e.target.value as any })
          }
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="A4">A4</option>
          <option value="Letter">Letter</option>
          <option value="Legal">Legal</option>
        </select>
        <div className="flex gap-1 rounded-lg bg-muted p-1">
          {(["portrait", "landscape"] as const).map((o) => (
            <button
              key={o}
              onClick={() => setPageSetup({ ...pageSetup, orientation: o })}
              className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold capitalize ${pageSetup.orientation === o ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}
            >
              {o}
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
