import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MediaStorageService } from "./media-storage.service";

describe("MediaStorageService", () => {
  it("writes, reads and removes generated storage keys", async () => {
    const root = await mkdtemp(join(tmpdir(), "open-newsroom-media-"));
    const previous = process.env.MEDIA_STORAGE_DIR;
    process.env.MEDIA_STORAGE_DIR = root;
    try {
      const storage = new MediaStorageService();
      const bytes = Buffer.from("image bytes");
      const key = await storage.write(bytes);
      expect(await storage.read(key)).toEqual(bytes);
      await storage.remove(key);
      await expect(storage.read(key)).rejects.toThrow();
    } finally {
      if (previous === undefined) delete process.env.MEDIA_STORAGE_DIR;
      else process.env.MEDIA_STORAGE_DIR = previous;
      await rm(root, { recursive: true, force: true });
    }
  });

  it("rejects storage keys that are not generated UUIDs", async () => {
    const storage = new MediaStorageService();
    await expect(storage.read("../secret")).rejects.toThrow("Invalid media storage key");
  });
});
