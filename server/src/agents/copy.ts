import { GoogleGenAI, Type } from '@google/genai';
import { z } from 'zod';
import { env } from '../config/env';
import type { ExtractOutput } from './extract';

const localizedCopySchema = z.object({
  title: z.string().trim().min(3),
  story: z.string().trim().min(10),
  description: z.string().trim().min(10),
});

export const copyOutputSchema = z.object({
  en: localizedCopySchema,
  hi: localizedCopySchema,
  kn: localizedCopySchema.optional(),
  ta: localizedCopySchema.optional(),
});

export type CopyOutput = z.infer<typeof copyOutputSchema>;

export interface CopyInput {
  extracted: ExtractOutput;
  artisanName: string;
  transcript?: string;
  englishTranscript?: string;
  requestedLanguages?: Array<'en' | 'hi' | 'kn' | 'ta'>;
}

export interface ICopyWriter {
  readonly modelName: string;
  readonly promptVersion: string;
  generateCopy(input: CopyInput): Promise<unknown>;
}

export class MockCopyWriter implements ICopyWriter {
  readonly modelName = 'mock-copywriter-v1';
  readonly promptVersion = 'copy-1.0';

  async generateCopy(input: CopyInput): Promise<CopyOutput> {
    const coreStoryEn = input.englishTranscript
      ? `${input.englishTranscript} Handcrafted by ${input.artisanName} using ${input.extracted.technique.toLowerCase()}.`
      : `Handcrafted ${input.extracted.craft} piece by ${input.artisanName} using ${input.extracted.materials.join(', ')}.`;

    const coreStoryHi = input.transcript
      ? `${input.transcript} (${input.artisanName} द्वारा हस्तनिर्मित)`
      : `${input.artisanName} द्वारा पारंपरिक ${input.extracted.craft} शैली में हस्तनिर्मित कृति।`;

    const result: CopyOutput = {
      en: {
        title: `Handcrafted ${input.extracted.craft} Piece`,
        story: coreStoryEn,
        description: `Authentic ${input.extracted.craft} featuring ${input.extracted.motifs.join(', ') || 'traditional motifs'} in ${input.extracted.colors.join(', ') || 'natural tones'}.`,
      },
      hi: {
        title: `हस्तनिर्मित ${input.extracted.craft} कलाकृति`,
        story: coreStoryHi,
        description: `${input.extracted.materials.join(', ')} से तैयार प्रामाणिक हस्तनिर्मित उत्पाद।`,
      },
    };

    if (input.requestedLanguages?.includes('kn')) {
      result.kn = {
        title: `ಕೈಯಿಂದ ತಯಾರಿಸಿದ ${input.extracted.craft}`,
        story: coreStoryEn,
        description: `ಸಾಂಪ್ರದಾಯಿಕ ಕರಕುಶಲ ಕಲೆಯ ಅಧಿಕೃತ ಉತ್ಪನ್ನ.`,
      };
    }
    if (input.requestedLanguages?.includes('ta')) {
      result.ta = {
        title: `கைவினை ${input.extracted.craft}`,
        story: coreStoryEn,
        description: `பாரம்பரிய கைவினைப்பொருள்.`,
      };
    }

    return result;
  }
}

export class GeminiCopyWriter implements ICopyWriter {
  readonly modelName = env.GEMINI_MODEL;
  readonly promptVersion = 'copy-gemini-1.0';
  private readonly ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

  async generateCopy(input: CopyInput): Promise<unknown> {
    const langs = input.requestedLanguages?.length ? input.requestedLanguages : ['en', 'hi'];
    const prompt = [
      `Write authentic marketplace product copy for an Indian artisan craft.`,
      `Artisan: ${input.artisanName}`,
      `Craft & motifs: ${JSON.stringify(input.extracted)}`,
      input.transcript ? `Artisan's own words (original): ${input.transcript}` : '',
      input.englishTranscript ? `Artisan's own words (English): ${input.englishTranscript}` : '',
      `Keep the artisan's own words and voice at the core of the story. Do not exaggerate or invent claims.`,
      `Produce entries for languages: ${langs.join(', ')} (always include en and hi).`,
    ]
      .filter(Boolean)
      .join('\n');

    const langBlock = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        story: { type: Type.STRING },
        description: { type: Type.STRING },
      },
      required: ['title', 'story', 'description'],
    };

    const response = await this.ai.models.generateContent({
      model: this.modelName,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            en: langBlock,
            hi: langBlock,
            ...(langs.includes('kn') ? { kn: langBlock } : {}),
            ...(langs.includes('ta') ? { ta: langBlock } : {}),
          },
          required: ['en', 'hi'],
        },
      },
    });

    const text = response.text ?? '{}';
    return JSON.parse(text);
  }
}

export async function runCopyWithRetry(
  writer: ICopyWriter,
  input: CopyInput,
): Promise<CopyOutput> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const raw = await writer.generateCopy(input);
      return copyOutputSchema.parse(raw);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('Copy generation failed validation after retry');
}

const useMock = env.STUDIO_MOCK_PROVIDERS || !env.GEMINI_API_KEY;
export const copyWriter: ICopyWriter = useMock ? new MockCopyWriter() : new GeminiCopyWriter();
