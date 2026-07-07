import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import type { StorageDriver, File, UploadResult } from "../storage.interface";

export class S3Driver implements StorageDriver {
  private client: S3Client;

  constructor(
    private bucket: string,
    private endpoint?: string,
    private region = "us-east-1",
  ) {
    this.client = new S3Client({
      region,
      endpoint,
      ...(endpoint
        ? { forcePathStyle: true }
        : {}),
    });
  }

  async upload(file: File, path?: string): Promise<UploadResult> {
    const key = path ?? `${randomUUID()}-${file.originalName}`;
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );
    return { key, url: this.getUrl(key) };
  }

  async delete(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
    );
  }

  getUrl(key: string): string {
    if (this.endpoint) {
      return `${this.endpoint}/${this.bucket}/${key}`;
    }
    return `https://${this.bucket}.s3.${this.region}.amazonaws.com/${key}`;
  }
}
