import { env } from '../config/env';
import { logger } from '../config/logger';

export interface ISmsProvider {
  sendOtp(phoneE164: string, code: string): Promise<{ devCode?: string }>;
}

export class MockSmsProvider implements ISmsProvider {
  async sendOtp(phoneE164: string, code: string): Promise<{ devCode?: string }> {
    const maskedPhone = `${phoneE164.slice(0, 3)}******${phoneE164.slice(-2)}`;
    logger.info({ maskedPhone, otp: code }, '[MockSmsProvider] OTP generated');
    if (env.NODE_ENV !== 'production') {
      return { devCode: code };
    }
    return {};
  }
}

export class Msg91SmsProvider implements ISmsProvider {
  async sendOtp(_phoneE164: string, _code: string): Promise<{ devCode?: string }> {
    throw new Error('SMS provider (MSG91/Twilio) is not configured');
  }
}

export const smsProvider: ISmsProvider = env.USE_MOCK_OTP
  ? new MockSmsProvider()
  : new Msg91SmsProvider();
