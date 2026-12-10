declare module "pdf-lib-encrypt" {
  import type * as pdfLib from "pdf-lib";

  export function configure(lib: typeof pdfLib): void;

  export function lock(
    pdfBytes: Uint8Array | ArrayBuffer,
    password: string
  ): Promise<Uint8Array<ArrayBuffer>>;

  export function unlock(
    pdfBytes: Uint8Array | ArrayBuffer,
    password?: string
  ): Promise<Uint8Array<ArrayBuffer>>;
}
