export interface VisionResult {
  qualityScore: number;
  cleanedKeys: string[];
  modelName: string;
  promptVersion: string;
}

export interface IImageCleaner {
  cleanImages(photoKeys: string[]): Promise<VisionResult>;
}

export class MockImageCleaner implements IImageCleaner {
  async cleanImages(photoKeys: string[]): Promise<VisionResult> {
    const cleanedKeys = photoKeys.map((key) =>
      key.startsWith('raw/') ? key.replace(/^raw\//, 'cleaned/') : `cleaned/${key}`,
    );
    return {
      qualityScore: 0.94,
      cleanedKeys,
      modelName: 'mock-vision-v1',
      promptVersion: 'vision-1.0',
    };
  }
}

export const imageCleaner: IImageCleaner = new MockImageCleaner();
