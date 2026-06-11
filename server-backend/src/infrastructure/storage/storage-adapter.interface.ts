import { Readable } from 'stream';

export interface UploadInput {
  key: string;
  body: Buffer | Readable;
  contentType?: string;
}

export interface UploadResult {
  path: string;
  etag?: string;
}

export interface FileStat {
  size: number;
  contentType?: string;
  lastModified: Date;
}

export interface Range {
  start: number;
  end?: number;
}

export interface StorageAdapter {
  upload(input: UploadInput): Promise<UploadResult>;
  download(path: string, range?: Range): Promise<Readable>;
  delete(path: string): Promise<void>;
  stat(path: string): Promise<FileStat>;
  exists(path: string): Promise<boolean>;
}
