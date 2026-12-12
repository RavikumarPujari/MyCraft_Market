import crypto from 'crypto';
import {
  AiJob,
  Artisan,
  Category,
  Craft,
  PriceSuggestion,
  Product,
  Submission,
} from '../models';
import { studioEvents } from '../queues/studio.events';
import { embeddingProvider } from '../services/embedding';
import { copyWriter, runCopyWithRetry } from './copy';
import { extractor, runExtractWithRetry } from './extract';
import { runPricingAgent } from './pricingAgent';
import { runPipelineDuplicateCheck } from './provenanceAgent';
import { speechToText } from './speech';
import { imageCleaner } from './vision';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

async function generateUniqueProductSlug(title: string): Promise<string> {
  const base = slugify(title) || 'craft-item';
  const suffix = crypto.randomBytes(3).toString('hex');
  return `${base}-${suffix}`;
}

async function recordAiStep<T>(
  submissionId: string,
  step: string,
  modelName: string,
  promptVersion: string,
  inputSummary: Record<string, unknown>,
  fn: () => Promise<T>,
  summarizeOutput: (out: T) => Record<string, unknown>,
): Promise<T> {
  const startedAt = new Date();
  const job = await AiJob.create({
    submissionId,
    step,
    status: 'running',
    modelName,
    promptVersion,
    input: inputSummary,
    startedAt,
  });

  studioEvents.emitProgress({
    submissionId,
    step,
    status: 'started',
    submissionStatus: 'processing',
    timestamp: startedAt.toISOString(),
  });

  try {
    const result = await fn();
    const finishedAt = new Date();
    job.status = 'completed';
    job.output = summarizeOutput(result);
    job.finishedAt = finishedAt;
    await job.save();

    studioEvents.emitProgress({
      submissionId,
      step,
      status: 'completed',
      submissionStatus: 'processing',
      timestamp: finishedAt.toISOString(),
    });

    return result;
  } catch (err) {
    const finishedAt = new Date();
    job.status = 'failed';
    job.error = (err as Error).message;
    job.finishedAt = finishedAt;
    await job.save();

    studioEvents.emitProgress({
      submissionId,
      step,
      status: 'failed',
      submissionStatus: 'failed',
      timestamp: finishedAt.toISOString(),
      data: { error: job.error },
    });

    throw err;
  }
}

export async function runStudioPipeline(submissionId: string): Promise<void> {
  const submission = await Submission.findById(submissionId);
  if (!submission) {
    throw new Error(`Submission not found: ${submissionId}`);
  }

  submission.status = 'processing';
  submission.currentStep = 'vision';
  await submission.save();

  try {
    const [artisan, craft] = await Promise.all([
      Artisan.findById(submission.artisanId).lean(),
      Craft.findById(submission.craftId).lean(),
    ]);

    if (!artisan || !craft) {
      throw new Error('Artisan or Craft not found for submission');
    }

    const craftName =
      (craft.translations as unknown as Record<string, { name?: string }>)?.en?.name ?? craft.slug;

    // 1. Vision
    const visionRes = await recordAiStep(
      submissionId,
      'vision',
      'mock-vision-v1',
      'vision-1.0',
      { photoCount: submission.photoKeys.length, photoKeys: submission.photoKeys },
      () => imageCleaner.cleanImages(submission.photoKeys),
      (out) => ({ qualityScore: out.qualityScore, cleanedKeys: out.cleanedKeys }),
    );
    submission.cleanedPhotoKeys = visionRes.cleanedKeys;
    submission.stepResults.vision = {
      qualityScore: visionRes.qualityScore,
      cleanedKeys: visionRes.cleanedKeys,
    };
    submission.currentStep = 'speech';
    await submission.save();

    // 2. Speech
    const speechRes = await recordAiStep(
      submissionId,
      'speech',
      'mock-speech-v1',
      'speech-1.0',
      { hasVoiceNote: Boolean(submission.voiceKey), voiceKey: submission.voiceKey ?? null },
      () => speechToText.transcribeAndTranslate(submission.voiceKey),
      (out) => ({
        detectedLang: out.detectedLang,
        transcriptLength: out.transcript.length,
      }),
    );
    submission.stepResults.speech = {
      transcript: speechRes.transcript,
      englishTranscript: speechRes.englishTranscript,
    };
    submission.currentStep = 'extract';
    await submission.save();

    // 3. Extract (Zod validated + 1 retry)
    const extractInput = {
      craftName,
      englishTranscript: speechRes.englishTranscript,
      materialsText: submission.productHints?.materialsText,
      photoCount: submission.photoKeys.length,
    };
    const extractRes = await recordAiStep(
      submissionId,
      'extract',
      extractor.modelName,
      extractor.promptVersion,
      { craftName, photoCount: extractInput.photoCount, hasTranscript: Boolean(speechRes.englishTranscript) },
      () => runExtractWithRetry(extractor, extractInput),
      (out) => out as unknown as Record<string, unknown>,
    );
    submission.stepResults.extract = extractRes as unknown as Record<string, unknown>;
    submission.currentStep = 'copy';
    await submission.save();

    // 4. Copy (Zod validated + 1 retry)
    const copyInput = {
      extracted: extractRes,
      artisanName: artisan.displayName,
      transcript: speechRes.transcript,
      englishTranscript: speechRes.englishTranscript,
    };
    const copyRes = await recordAiStep(
      submissionId,
      'copy',
      copyWriter.modelName,
      copyWriter.promptVersion,
      { craft: extractRes.craft, artisanName: artisan.displayName },
      () => runCopyWithRetry(copyWriter, copyInput),
      (out) => ({
        languages: Object.keys(out),
        enTitle: out.en.title,
      }),
    );
    submission.stepResults.copy = copyRes as unknown as Record<string, unknown>;
    submission.currentStep = 'pricing';
    await submission.save();

    // 5. Pricing (Phase 4 formula)
    const craftingDays = submission.productHints?.craftingDays ?? 3;
    const pricingRes = await recordAiStep(
      submissionId,
      'pricing',
      'pricing-engine-v1',
      'pricing-1.0',
      {
        artisanMinHourlyRateMinor: artisan.minHourlyRateMinor,
        craftingDays,
        materialsCount: extractRes.materials.length,
      },
      () =>
        runPricingAgent({
          artisanMinHourlyRateMinor: artisan.minHourlyRateMinor,
          craftingDays,
          materialsCount: extractRes.materials.length,
          craftId: String(craft._id),
          queryText: `${copyRes.en.title} ${extractRes.materials.join(' ')}`,
        }),
      (out) => ({
        totalMinor: out.totalMinor,
        lowMinor: out.lowMinor,
        highMinor: out.highMinor,
        floorTotalMinor: out.floorTotalMinor,
      }),
    );
    submission.stepResults.pricing = {
      lowMinor: pricingRes.lowMinor,
      highMinor: pricingRes.highMinor,
      suggestedMinor: pricingRes.totalMinor,
      rationale: pricingRes.rationale,
    };
    submission.currentStep = 'provenance_check';
    await submission.save();

    // 6. Duplicate check ONLY (no Passport created until approval)
    const dupRes = await recordAiStep(
      submissionId,
      'provenance_check',
      'duplicate-checker-v1',
      'provenance-1.0',
      { rawMediaKey: submission.photoKeys[0] },
      () => runPipelineDuplicateCheck(submission.photoKeys[0]),
      (out) => ({
        duplicateFlag: out.duplicateFlag,
        minHammingDistance: out.minHammingDistance,
      }),
    );
    submission.stepResults.duplicateCheck = {
      duplicateFlag: dupRes.duplicateFlag,
      topScore: dupRes.topScore,
    };

    // 7. Create draft Product (status: awaiting_artisan, NOT public)
    const category = await Category.findOne({ slug: extractRes.suggestedCategorySlug }).lean();
    const slug = await generateUniqueProductSlug(copyRes.en.title);
    const textEmbedding = await embeddingProvider.embedText(
      `${copyRes.en.title} ${copyRes.en.description} ${extractRes.materials.join(' ')}`,
    );

    const mediaEntries: Array<{
      kind: 'raw_photo' | 'ai_photo' | 'voice_note';
      storageKey: string;
      captionLang?: string;
      transcript?: string;
    }> = [];

    for (let i = 0; i < submission.photoKeys.length; i++) {
      mediaEntries.push({ kind: 'raw_photo', storageKey: submission.photoKeys[i] });
      if (visionRes.cleanedKeys[i]) {
        mediaEntries.push({ kind: 'ai_photo', storageKey: visionRes.cleanedKeys[i] });
      }
    }
    if (submission.voiceKey) {
      mediaEntries.push({
        kind: 'voice_note',
        storageKey: submission.voiceKey,
        captionLang: speechRes.detectedLang,
        transcript: speechRes.transcript,
      });
    }

    const draftProduct = await Product.create({
      slug,
      artisanId: artisan._id,
      craftId: craft._id,
      categoryIds: category ? [category._id] : [],
      status: 'awaiting_artisan',
      isGi: craft.isGiTagged,
      materials: extractRes.materials,
      ecoFriendly: true,
      craftingDays,
      customizable: submission.productHints?.customizable ?? false,
      stock: 1,
      editionSize: 1,
      translations: copyRes,
      translationSource: { hi: 'ai' },
      media: mediaEntries,
      price: {
        currency: 'INR',
        totalMinor: pricingRes.totalMinor,
        artisanPayoutMinor: pricingRes.artisanPayoutMinor,
        materialsMinor: pricingRes.materialsMinor,
        packagingMinor: pricingRes.packagingMinor,
        platformFeeMinor: pricingRes.platformFeeMinor,
        marketReferenceMinor: pricingRes.marketReferenceMinor,
      },
      embedding: textEmbedding,
    });

    await PriceSuggestion.create({
      productId: draftProduct._id,
      lowMinor: pricingRes.lowMinor,
      highMinor: pricingRes.highMinor,
      rationale: pricingRes.rationale,
    });

    await AiJob.updateMany({ submissionId }, { $set: { productId: draftProduct._id } });

    submission.productId = draftProduct._id;
    submission.status = 'awaiting_artisan';
    submission.currentStep = 'review_gate';
    submission.markModified('stepResults');
    await submission.save();

    studioEvents.emitProgress({
      submissionId,
      step: 'review_gate',
      status: 'awaiting_artisan',
      submissionStatus: 'awaiting_artisan',
      timestamp: new Date().toISOString(),
      data: { productId: String(draftProduct._id), slug: draftProduct.slug },
    });
  } catch (err) {
    submission.status = 'failed';
    submission.error = (err as Error).message;
    await submission.save();
    throw err;
  }
}
