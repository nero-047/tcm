import { writeFile, unlink, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { randomUUID } from "node:crypto";
import type { StorageDriver, File, UploadResult } from "../storage.interface";

export class LocalDriver implements StorageDriver {
  constructor(private basePath: string) {}

  async upload(file: File, path?: string): Promise<UploadResult> {
    const key = path ?? `${randomUUID()}-${file.originalName}`;
    const fullPath = join(this.basePath, key);
    await mkdir(dirname(fullPath), { recursive: true });
    await writeFile(fullPath, file.buffer);
    return { key, url: this.getUrl(key) };
  }

  async delete(key: string): Promise<void> {
    await unlink(join(this.basePath, key)).catch(() => {});
  }

  getUrl(key: string): string {
    return `/uploads/${key}`;
  }
}
