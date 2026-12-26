import type { CoverType } from "@calendary/shared";

const JPEG = [0xff, 0xd8, 0xff];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const RIFF = [0x52, 0x49, 0x46, 0x46];
const WEBP = [0x57, 0x45, 0x42, 0x50];

const hasBytes = (bytes: Uint8Array, signature: number[], offset = 0) =>
  signature.every((byte, i) => bytes[offset + i] === byte);

/** Tells an image by its first bytes. Null for anything a cover cannot be. */
export function detectImageType(bytes: Uint8Array): CoverType | null {
  if (hasBytes(bytes, JPEG)) return "image/jpeg";
  if (hasBytes(bytes, PNG)) return "image/png";
  if (hasBytes(bytes, RIFF) && hasBytes(bytes, WEBP, 8)) return "image/webp";
  return null;
}
