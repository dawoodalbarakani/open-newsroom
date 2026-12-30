export const MAX_MEDIA_BYTES = 8 * 1024 * 1024;
export type SupportedImageMime = "image/jpeg" | "image/png" | "image/gif" | "image/webp";

  const normalized = value.replace(/\\/g, "/").split("/").pop()?.replace(/[\u0000-\u001f\u007f]/g, "").trim() ?? "";
  const normalized = value.replace(/\\/g, "/").split("/").pop()?.replace(/[\\x00-\\x1f\\x7f]/g, "").trim() ?? "";
  return normalized.slice(0, 180) || "upload";
}

export function detectImageMime(bytes: Uint8Array): SupportedImageMime | null {
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a) return "image/png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 6 && String.fromCharCode(...bytes.slice(0, 6)).match(/^GIF8[79]a$/)) return "image/gif";
  if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}

export function decodeImagePayload(value: string): Buffer {
  if (!value || value.length > Math.ceil(MAX_MEDIA_BYTES * 4 / 3) + 8 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value)) {
    throw new Error("Image payload must be valid base64 and no larger than 8 MiB");
  }
  const bytes = Buffer.from(value, "base64");
  if (!bytes.length || bytes.length > MAX_MEDIA_BYTES || bytes.toString("base64") !== value) throw new Error("Image payload must be valid base64 and no larger than 8 MiB");
  return bytes;
}
