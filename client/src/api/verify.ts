import axios from 'axios';
import { API_BASE_URL, apiClient, resolveMockLang, USE_MOCK } from '@/api/client';
import { mockPassports } from '@/mocks/verify';
import type {
  ApiErrorPayload,
  ApiItemResponse,
  PassportRecord,
  SupportedLang,
} from '@/types/domain';

function localizePassport(record: PassportRecord, lang?: SupportedLang): PassportRecord {
  const locale = resolveMockLang(lang);
  const localized = record.translations?.[locale];
  if (!localized) return record;
  return {
    ...record,
    product: {
      ...record.product,
      title: localized.productTitle,
    },
    craft: {
      ...record.craft,
      name: localized.craftName,
    },
  };
}

export const verifyApi = {
  async verifyByCode(code: string, lang?: SupportedLang): Promise<PassportRecord | null> {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return null;

    if (USE_MOCK) {
      const found = mockPassports[normalized] ?? null;
      return found ? localizePassport(found, lang) : null;
    }

    try {
      const { data } = await apiClient.get<ApiItemResponse<PassportRecord>>(
        `/verify/${encodeURIComponent(normalized)}`,
        { params: lang ? { lang } : undefined }
      );
      return data.data;
    } catch (err) {
      if (axios.isAxiosError<ApiErrorPayload>(err) && err.response?.status === 404) {
        return null;
      }
      throw err;
    }
  },

  getQrImageUrl(code: string): string | null {
    const normalized = code.trim().toUpperCase();
    if (!normalized || USE_MOCK) return null;
    return `${API_BASE_URL}/verify/${encodeURIComponent(normalized)}/qr`;
  },
};
