import { PDFDocument } from "pdf-lib";

export type PageItem = {
  id: string;
  file: File;
  pageIndex: number; // 0-based index within its original file
  type: "pdf" | "image";
  rotation?: number;
};

// Naya Merge Logic: Jo pages user ne reorder kiye, sirf wahi extract karke merge karo
export async function mergePagesToPdf(pages: PageItem[]): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create();
  
  // Cache files taake baar baar load na karna pade
  const fileCache = new Map<string, ArrayBuffer>();

  for (const pageItem of pages) {
    // Agar buffer cache mein nahi hai, to load karo
    if (!fileCache.has(pageItem.file.name + pageItem.file.size)) {
      const buf = await pageItem.file.arrayBuffer();
      fileCache.set(pageItem.file.name + pageItem.file.size, buf);
    }
    const arrayBuffer = fileCache.get(pageItem.file.name + pageItem.file.size)!;

    if (pageItem.type === "pdf") {
      const pdf = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
      const [copiedPage] = await mergedPdf.copyPages(pdf, [pageItem.pageIndex]);
      mergedPdf.addPage(copiedPage);
    } else if (pageItem.type === "image") {
      let image;
      if (pageItem.file.type === "image/jpeg" || pageItem.file.type === "image/jpg") {
        image = await mergedPdf.embedJpg(arrayBuffer);
      } else if (pageItem.file.type === "image/png") {
        image = await mergedPdf.embedPng(arrayBuffer);
      } else {
        continue;
      }
      const page = mergedPdf.addPage([image.width, image.height]);
      page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
    }
  }

  return await mergedPdf.save();
}