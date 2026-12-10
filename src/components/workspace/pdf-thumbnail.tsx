"use client";

import { useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { Loader2 } from "lucide-react";

// CDN worker for Next.js compatibility
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

export function PdfThumbnail({ file, pageIndex }: { file: File; pageIndex: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    
    async function renderPage() {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const page = await pdf.getPage(pageIndex + 1);
        
        if (!isMounted || !canvasRef.current) return;

        const viewport = page.getViewport({ scale: 0.5 }); // Chhota scale for speed
        const canvas = canvasRef.current;
        const context = canvas.getContext("2d");

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        if (context) {
          await page.render({ canvasContext: context, viewport, canvas }).promise;
        }
        if (isMounted) setLoading(false);
      } catch (err) {
        console.error("Thumbnail error:", err);
        if (isMounted) setLoading(false);
      }
    }

    renderPage();
    return () => { isMounted = false; };
  }, [file, pageIndex]);

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-gray-100 overflow-hidden rounded-t-lg">
      {loading && <Loader2 className="absolute h-6 w-6 animate-spin text-gray-400" />}
      <canvas 
        ref={canvasRef} 
        className={`max-h-full max-w-full object-contain transition-opacity duration-300 ${loading ? 'opacity-0' : 'opacity-100'}`} 
      />
    </div>
  );
}