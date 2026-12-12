import fs from 'fs/promises';
import path from 'path';
import { env } from '../config/env';

export interface IStorage {
  putObject(key: string, data: Buffer): Promise<string>;
  getObject(key: string): Promise<Buffer>;
  exists(key: string): Promise<boolean>;
}

export class LocalStorageService implements IStorage {
  private readonly baseDir: string;

  constructor(baseDir = env.STORAGE_LOCAL_DIR) {
    this.baseDir = path.resolve(process.cwd(), baseDir);
  }

  private resolveSafePath(key: string): string {
    const normalized = key.replace(/\\/g, '/').replace(/^\/+/, '');
    const fullPath = path.resolve(this.baseDir, normalized);
    if (!fullPath.startsWith(this.baseDir)) {
      throw new Error(`Invalid storage key path traversal: ${key}`);
    }
    return fullPath;
  }

  async putObject(key: string, data: Buffer): Promise<string> {
    const fullPath = this.resolveSafePath(key);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, data);
    return key;
  }

  async getObject(key: string): Promise<Buffer> {
    const fullPath = this.resolveSafePath(key);
    return fs.readFile(fullPath);
  }

  async exists(key: string): Promise<boolean> {
    try {
      const fullPath = this.resolveSafePath(key);
      await fs.access(fullPath);
      return true;
    } catch {
      return false;
    }
  }
}

export const storageService: IStorage = new LocalStorageService();
