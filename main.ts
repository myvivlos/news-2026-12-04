import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY_FILENAME = "entry.png";
const DEFAULT_OUTPUT_DIR = "/output";
const MAX_BYTES = 1048576; // 1 MiB
const MAX_WIDTH = 1024;
const MAX_HEIGHT = 1024;

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const PNG_IHDR_TYPE = "IHDR";
const PNG_IHDR_DATA_LENGTH = 13;
const PNG_IHDR_DIMENSIONS_END = 24;
const PNG_IHDR_CHUNK_END = 33;

function validatePngHeader(bytes: Buffer): void {
  if (
    bytes.length < PNG_SIGNATURE.length ||
    !bytes.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)
  ) {
    return;
  }

  if (bytes.length < PNG_IHDR_DIMENSIONS_END) {
    throw new Error(
      `PNG header truncated: need at least ${PNG_IHDR_DIMENSIONS_END} bytes to read IHDR dimensions, got ${bytes.length}`
    );
  }

  const chunkLength = bytes.readUInt32BE(8);
  const chunkType = bytes.subarray(12, 16).toString("ascii");
  if (chunkType !== PNG_IHDR_TYPE || chunkLength !== PNG_IHDR_DATA_LENGTH) {
    throw new Error(
      `Invalid PNG IHDR chunk: expected ${PNG_IHDR_DATA_LENGTH}-byte ${PNG_IHDR_TYPE}, got ${chunkLength}-byte ${JSON.stringify(chunkType)}`
    );
  }

  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);

  if (width === 0 || width > MAX_WIDTH) {
    throw new Error(`PNG width limit failed: got ${width}px, allowed 1..${MAX_WIDTH}px`);
  }
  if (height === 0 || height > MAX_HEIGHT) {
    throw new Error(`PNG height limit failed: got ${height}px, allowed 1..${MAX_HEIGHT}px`);
  }

  if (bytes.length < PNG_IHDR_CHUNK_END) {
    throw new Error(
      `PNG IHDR chunk truncated: need at least ${PNG_IHDR_CHUNK_END} bytes, got ${bytes.length}`
    );
  }
}

function main(): void {
  const sourcePath = fileURLToPath(new URL(ENTRY_FILENAME, import.meta.url));
  const bytes = readFileSync(sourcePath);

  if (bytes.length === 0) {
    throw new Error(`Image byte size limit failed: ${ENTRY_FILENAME} is empty (0 bytes)`);
  }
  if (bytes.length > MAX_BYTES) {
    throw new Error(
      `Image byte size limit failed: got ${bytes.length} bytes, maximum is ${MAX_BYTES} bytes`
    );
  }

  validatePngHeader(bytes);

  const REQUIRED_OUTPUT_FILENAME = "entry.png";
  const VERSION = "1.0.0";
  const COMPETITION = "news-image-20261204";
  const EDITION = "4 December 2026";

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || DEFAULT_OUTPUT_DIR;
  const outputPath = join(outputDir, ENTRY_FILENAME);
  if (!outputPath.endsWith(REQUIRED_OUTPUT_FILENAME)) {
    throw new Error(
      `Output filename guard failed: resolved path ${outputPath} does not end with ${REQUIRED_OUTPUT_FILENAME}`
    );
  }

  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outputPath, bytes);

  console.log(
    `[${COMPETITION} v${VERSION} · ${EDITION}] wrote ${outputPath} (${bytes.length} bytes)`
  );
}

main();
