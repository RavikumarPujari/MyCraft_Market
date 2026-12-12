import type { Request, Response } from 'express';
import QRCode from 'qrcode';
import { z } from 'zod';
import { env } from '../config/env';
import { AppError } from '../middleware/errorHandler';
import { Passport } from '../models';
import { verifyChain } from '../services/provenance';
import { resolveTranslation, SUPPORTED_LANGS, type SupportedLang } from '../utils/i18n';

export const verifyCodeParamSchema = z.object({
  code: z.string().trim().min(4).max(32),
});

export const verifyQuerySchema = z.object({
  lang: z
    .enum(SUPPORTED_LANGS as unknown as [string, ...string[]])
    .default('en')
    .transform((v) => v as SupportedLang),
});

export async function verifyPassportByCode(req: Request, res: Response): Promise<void> {
  const { code } = req.params as unknown as z.infer<typeof verifyCodeParamSchema>;
  const { lang } = req.query as unknown as z.infer<typeof verifyQuerySchema>;

  const passport = await Passport.findOne({ publicCode: code })
    .populate({
      path: 'productId',
      select: 'slug translations craftId',
      populate: {
        path: 'craftId',
        select: 'slug isGiTagged giRegistryRef translations regionId',
        populate: {
          path: 'regionId',
          select: 'state cluster',
        },
      },
    })
    .populate({
      path: 'artisanId',
      select: 'slug displayName',
    })
    .lean();

  if (!passport) {
    throw new AppError(`Passport not found for code: ${code}`, 404, 'PASSPORT_NOT_FOUND');
  }

  const chain = await verifyChain(passport._id);

  const productDoc = passport.productId as unknown as {
    slug?: string;
    translations?: Record<string, { title?: string }>;
    craftId?: {
      slug?: string;
      isGiTagged?: boolean;
      giRegistryRef?: string;
      translations?: Record<string, { name?: string }>;
      regionId?: { state?: string; cluster?: string };
    };
  } | null;

  const artisanDoc = passport.artisanId as unknown as {
    slug?: string;
    displayName?: string;
  } | null;

  const productTitle = productDoc?.translations
    ? resolveTranslation(productDoc.translations, lang).value?.title ?? ''
    : '';
  const craftName = productDoc?.craftId?.translations
    ? resolveTranslation(productDoc.craftId.translations, lang).value?.name ?? ''
    : '';

  const verificationStatus =
    passport.duplicateFlag === 'flagged'
      ? 'under_review'
      : passport.duplicateFlag === 'confirmed_copy'
        ? 'revoked'
        : 'verified';

  res.json({
    data: {
      publicCode: passport.publicCode,
      editionNo: passport.editionNo,
      verificationStatus,
      contentHash: passport.contentHash,
      registeredAt: passport.createdAt,
      chain: {
        valid: chain.valid,
        totalEvents: chain.totalEvents,
      },
      product: {
        slug: productDoc?.slug ?? '',
        title: productTitle,
      },
      artisan: {
        slug: artisanDoc?.slug ?? '',
        displayName: artisanDoc?.displayName ?? '',
      },
      craft: productDoc?.craftId
        ? {
            slug: productDoc.craftId.slug ?? '',
            name: craftName,
            isGiTagged: Boolean(productDoc.craftId.isGiTagged),
            ...(productDoc.craftId.giRegistryRef
              ? { giRegistryRef: productDoc.craftId.giRegistryRef }
              : {}),
          }
        : null,
      region: productDoc?.craftId?.regionId
        ? {
            state: productDoc.craftId.regionId.state ?? '',
            cluster: productDoc.craftId.regionId.cluster ?? '',
          }
        : null,
    },
    meta: {
      lang,
    },
  });
}

export async function getPassportQrCode(req: Request, res: Response): Promise<void> {
  const { code } = req.params as unknown as z.infer<typeof verifyCodeParamSchema>;

  const passport = await Passport.findOne({ publicCode: code }).select('publicCode').lean();
  if (!passport) {
    throw new AppError(`Passport not found for code: ${code}`, 404, 'PASSPORT_NOT_FOUND');
  }

  const baseUrl = env.PUBLIC_WEB_URL.replace(/\/+$/, '');
  const verifyUrl = `${baseUrl}/verify/${passport.publicCode}`;

  const pngBuffer = await QRCode.toBuffer(verifyUrl, {
    type: 'png',
    width: 320,
    margin: 2,
  });

  res.setHeader('Content-Type', 'image/png');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.send(pngBuffer);
}
