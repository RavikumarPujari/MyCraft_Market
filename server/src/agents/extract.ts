import { GoogleGenAI, Type } from '@google/genai';
import { z } from 'zod';
import { env } from '../config/env';

export const extractOutputSchema = z.object({
  craft: z.string().trim().min(2),
  materials: z.array(z.string().trim().min(1)).min(1),
  motifs: z.array(z.string().trim().min(1)).default([]),
  colors: z.array(z.string().trim().min(1)).default([]),
  technique: z.string().trim().min(2),
  suggestedCategorySlug: z.string().trim().min(2),
});

export type ExtractOutput = z.infer<typeof extractOutputSchema>;

export interface ExtractInput {
  craftName: string;
  englishTranscript?: string;
  materialsText?: string;
  photoCount: number;
}

export interface IExtractor {
  readonly modelName: string;
  readonly promptVersion: string;
  extract(input: ExtractInput): Promise<unknown>;
}

export class MockExtractor implements IExtractor {
  readonly modelName = 'mock-extractor-v1';
  readonly promptVersion = 'extract-1.0';

  async extract(input: ExtractInput): Promise<ExtractOutput> {
    const materials = input.materialsText
      ? input.materialsText
          .split(',')
          .map((m) => m.trim())
          .filter(Boolean)
      : ['Quartz powder', 'Cobalt oxide', 'Natural glaze'];

    return {
      craft: input.craftName || 'Jaipur Blue Pottery',
      materials: materials.length > 0 ? materials : ['Natural clay'],
      motifs: ['Floral vine', 'Mughal arch'],
      colors: ['Cobalt blue', 'Turquoise', 'Ivory white'],
      technique: 'Hand-molded and mineral-glazed kiln firing',
      suggestedCategorySlug: 'tableware',
    };
  }
}

export class GeminiExtractor implements IExtractor {
  readonly modelName = env.GEMINI_MODEL;
  readonly promptVersion = 'extract-gemini-1.0';
  private readonly ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

  async extract(input: ExtractInput): Promise<unknown> {
    const prompt = [
      `Extract structured craft metadata for an Indian handmade product.`,
      `Craft form: ${input.craftName}`,
      input.englishTranscript ? `Artisan voice transcript: ${input.englishTranscript}` : '',
      input.materialsText ? `Materials hint: ${input.materialsText}` : '',
      `Photos provided: ${input.photoCount}`,
      `Return valid JSON matching the schema. Use suggestedCategorySlug from: tableware, wall-art, apparel-textiles, living-room, festive-gifting, corporate-gifting.`,
    ]
      .filter(Boolean)
      .join('\n');

    const response = await this.ai.models.generateContent({
      model: this.modelName,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            craft: { type: Type.STRING },
            materials: { type: Type.ARRAY, items: { type: Type.STRING } },
            motifs: { type: Type.ARRAY, items: { type: Type.STRING } },
            colors: { type: Type.ARRAY, items: { type: Type.STRING } },
            technique: { type: Type.STRING },
            suggestedCategorySlug: { type: Type.STRING },
          },
          required: [
            'craft',
            'materials',
            'motifs',
            'colors',
            'technique',
            'suggestedCategorySlug',
          ],
        },
      },
    });

    const text = response.text ?? '{}';
    return JSON.parse(text);
  }
}

/**
 * Validates extractor output with Zod, retrying once on schema/parse failure.
 */
export async function runExtractWithRetry(
  extractor: IExtractor,
  input: ExtractInput,
): Promise<ExtractOutput> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const raw = await extractor.extract(input);
      return extractOutputSchema.parse(raw);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('Extraction failed validation after retry');
}

const useMock = env.STUDIO_MOCK_PROVIDERS || !env.GEMINI_API_KEY;
export const extractor: IExtractor = useMock ? new MockExtractor() : new GeminiExtractor();
