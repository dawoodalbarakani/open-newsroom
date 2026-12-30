import { describe, expect, it } from "vitest";
import { decodeImagePayload, detectImageMime, normalizeMediaFilename } from "./media-validation";

describe("media upload validation", () => {
  it("normalizes file names and strips client-supplied path segments", () => {
    expect(normalizeMediaFilename("../../cover.png")).toBe("cover.png");
    expect(normalizeMediaFilename("")).toBe("upload");
    expect(normalizeMediaFilename("cover\u0000.png")).toBe("cover.png");
  });

  it("detects supported image formats from file signatures", () => {
    expect(detectImageMime(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("image/png");
    expect(detectImageMime(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(detectImageMime(Buffer.from("GIF89a"))).toBe("image/gif");
    expect(detectImageMime(Buffer.from("RIFF0000WEBP"))).toBe("image/webp");
    expect(detectImageMime(Buffer.from("<svg></svg>"))).toBeNull();
  });

  it("rejects malformed base64 and empty data", () => {
    expect(() => decodeImagePayload("not-base64")).toThrow();
    expect(() => decodeImagePayload("")).toThrow();
  });
});
