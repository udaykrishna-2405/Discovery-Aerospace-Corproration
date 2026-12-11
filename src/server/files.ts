// Upload checks: extension AND magic bytes must agree, max 5 MB, and photo metadata stripped.

export const MAX_FILE_BYTES = 5 * 1024 * 1024;

type Kind = "doc" | "image";
type Checked = { bytes: Uint8Array; ext: string; contentType: string };

const SIGNATURES: { ext: string[]; type: string; kind: Kind; magic: number[] }[] = [
  { ext: ["pdf"], type: "application/pdf", kind: "doc", magic: [0x25, 0x50, 0x44, 0x46, 0x2d] }, // %PDF-
  { ext: ["doc"], type: "application/msword", kind: "doc", magic: [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1] }, // OLE2
  { ext: ["docx"], type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", kind: "doc", magic: [0x50, 0x4b, 0x03, 0x04] }, // ZIP
  { ext: ["jpg", "jpeg"], type: "image/jpeg", kind: "image", magic: [0xff, 0xd8, 0xff] },
  { ext: ["png"], type: "image/png", kind: "image", magic: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
];

export class UploadError extends Error {}

export async function checkFile(file: File, kind: Kind): Promise<Checked> {
  if (file.size === 0) throw new UploadError("A file is empty.");
  if (file.size > MAX_FILE_BYTES) throw new UploadError("Each file must be 5 MB or smaller.");
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const sig = SIGNATURES.find((s) => s.kind === kind && s.ext.includes(ext));
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!sig || !sig.magic.every((b, i) => bytes[i] === b)) {
    throw new UploadError(kind === "doc" ? "Upload PDF, DOC or DOCX files only." : "Upload JPEG or PNG photos only.");
  }
  // A .docx is a ZIP: also require the Word document part, so other ZIPs are refused.
  if (sig.ext[0] === "docx" && !containsAscii(bytes, "word/")) throw new UploadError("Upload PDF, DOC or DOCX files only.");
  return { bytes: kind === "image" ? stripImageMetadata(bytes) : bytes, ext: sig.ext[0], contentType: sig.type };
}

function containsAscii(bytes: Uint8Array, text: string): boolean {
  const needle = new TextEncoder().encode(text);
  outer: for (let i = 0; i <= bytes.length - needle.length; i++) {
    for (let j = 0; j < needle.length; j++) if (bytes[i + j] !== needle[j]) continue outer;
    return true;
  }
  return false;
}

/** Removes EXIF/XMP/comments (JPEG APP1–APP15, COM) and PNG text/EXIF chunks. Pixels are untouched. */
export function stripImageMetadata(bytes: Uint8Array): Uint8Array {
  return bytes[0] === 0xff ? stripJpeg(bytes) : stripPng(bytes);
}

function stripJpeg(b: Uint8Array): Uint8Array {
  const out: Uint8Array[] = [b.subarray(0, 2)]; // SOI
  let i = 2;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) throw new UploadError("This photo file is damaged.");
    const marker = b[i + 1];
    if (marker === 0xda) {
      out.push(b.subarray(i)); // start of scan: image data to the end
      return concat(out);
    }
    const len = (b[i + 2] << 8) | b[i + 3];
    if (len < 2 || i + 2 + len > b.length) throw new UploadError("This photo file is damaged.");
    const drop = (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe; // APP1..APP15, COM (APP0/JFIF kept)
    if (!drop) out.push(b.subarray(i, i + 2 + len));
    i += 2 + len;
  }
  throw new UploadError("This photo file is damaged.");
}

const PNG_DROP = new Set(["eXIf", "tEXt", "iTXt", "zTXt", "tIME"]);

function stripPng(b: Uint8Array): Uint8Array {
  const out: Uint8Array[] = [b.subarray(0, 8)];
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let i = 8;
  while (i + 12 <= b.length) {
    const len = view.getUint32(i);
    const type = String.fromCharCode(b[i + 4], b[i + 5], b[i + 6], b[i + 7]);
    const end = i + 12 + len;
    if (end > b.length) throw new UploadError("This photo file is damaged.");
    if (!PNG_DROP.has(type)) out.push(b.subarray(i, end));
    i = end;
    if (type === "IEND") return concat(out);
  }
  throw new UploadError("This photo file is damaged.");
}

function concat(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}
