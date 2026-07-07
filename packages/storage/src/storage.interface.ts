export interface UploadResult {
  key: string;
  url: string;
}

export interface StorageDriver {
  upload(file: File, path?: string): Promise<UploadResult>;
  delete(key: string): Promise<void>;
  getUrl(key: string): string;
}

export interface File {
  buffer: Buffer;
  mimetype: string;
  originalName: string;
  size: number;
}
