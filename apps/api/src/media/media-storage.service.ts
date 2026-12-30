import { Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { dirname, resolve, sep } from "node:path";

@Injectable()
export class MediaStorageService {
  private readonly root = resolve(process.env.MEDIA_STORAGE_DIR ?? "uploads/media");

  private resolveKey(storageKey: string): string {
    if (!/^[0-9a-f-]{36}$/.test(storageKey)) throw new Error("Invalid media storage key");
    const target = resolve(this.root, storageKey);
    if (!target.startsWith(this.root + sep)) throw new Error("Invalid media storage path");
    return target;
  }

  async write(bytes: Buffer): Promise<string> {
    const storageKey = randomUUID();
    const target = this.resolveKey(storageKey);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, bytes, { flag: "wx", mode: 0o600 });
    return storageKey;
  }

  async read(storageKey: string): Promise<Buffer> {
    return readFile(this.resolveKey(storageKey));
  }

  async remove(storageKey: string): Promise<void> {
    await unlink(this.resolveKey(storageKey)).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw error;
    });
  }
}
