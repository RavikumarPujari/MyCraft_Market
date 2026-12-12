import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, Phone, ShieldCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { authApi, getApiErrorMessage, USE_MOCK } from '@/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import type { UserRole } from '@/types/domain';

const phoneSchema = z.object({
  phone: z
    .string()
    .trim()
    .regex(
      /^(\+91)?\d{10}$/,
      'Enter a 10-digit Indian mobile number (or +91 followed by 10 digits)'
    ),
});

const otpSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter the 6-digit OTP code'),
});

interface OtpLoginCardProps {
  onSuccess?: () => void;
}

export function OtpLoginCard({ onSuccess }: OtpLoginCardProps) {
  const { t } = useTranslation();
  const { setSession } = useAuth();

  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneValue, setPhoneValue] = useState('');
  const [devCode, setDevCode] = useState<string | null>(null);
  const [mockRole, setMockRole] = useState<UserRole>('buyer');
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const phoneForm = useForm<z.infer<typeof phoneSchema>>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: '' },
  });

  const otpForm = useForm<z.infer<typeof otpSchema>>({
    resolver: zodResolver(otpSchema),
    defaultValues: { code: '' },
  });

  const handleRequestOtp = async (values: z.infer<typeof phoneSchema>) => {
    setServerError(null);
    setIsSubmitting(true);
    try {
      const res = await authApi.requestOtp(values.phone);
      setPhoneValue(values.phone);
      setDevCode(res.devCode ?? null);
      if (res.devCode) {
        otpForm.setValue('code', res.devCode);
      }
      setStep('otp');
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Failed to send OTP'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (values: z.infer<typeof otpSchema>) => {
    setServerError(null);
    setIsSubmitting(true);
    try {
      const session = await authApi.verifyOtp(phoneValue, values.code, mockRole);
      setSession(session);
      onSuccess?.();
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Invalid or expired OTP'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8">
      <div className="space-y-2">
        <Badge variant={USE_MOCK ? 'ochre' : 'verified'}>
          {USE_MOCK ? 'Mock OTP Mode' : 'Express API OTP'}
        </Badge>
        <h1 className="font-serif text-2xl font-semibold text-foreground md:text-3xl">
          {t('auth.title')}
        </h1>
        <p className="text-sm text-muted-foreground">{t('auth.subtitle')}</p>
      </div>

      {serverError ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-xs font-medium text-destructive"
        >
          {serverError}
        </div>
      ) : null}

      {step === 'phone' ? (
        <form onSubmit={phoneForm.handleSubmit(handleRequestOtp)} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="phone-input" className="text-xs font-semibold text-foreground">
              {t('auth.phoneLabel')}
            </label>
            <div className="relative">
              <Phone
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                id="phone-input"
                type="tel"
                inputMode="tel"
                placeholder="9876543210"
                {...phoneForm.register('phone')}
                className="h-11 w-full rounded-md border border-input bg-background pl-10 pr-3 text-sm text-foreground"
              />
            </div>
            {phoneForm.formState.errors.phone ? (
              <p className="text-xs text-destructive">{phoneForm.formState.errors.phone.message}</p>
            ) : null}
          </div>

          {USE_MOCK ? (
            <div className="space-y-1.5 rounded-lg border border-border bg-background p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Mock Session Role (for local testing)
              </p>
              <div className="flex gap-2">
                {(['buyer', 'artisan', 'admin'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setMockRole(r)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-semibold capitalize ${
                      mockRole === r
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-foreground'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? t('auth.sendingOtp') : t('auth.sendOtp')}
          </Button>
        </form>
      ) : (
        <form onSubmit={otpForm.handleSubmit(handleVerifyOtp)} className="space-y-4">
          <div className="rounded-lg border border-border bg-background p-3 text-xs text-muted-foreground">
            <span>{t('auth.otpSentTo', { phone: phoneValue })}</span>
            {devCode ? (
              <p className="mt-1 font-semibold text-verified">Dev OTP code: {devCode}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="otp-input" className="text-xs font-semibold text-foreground">
              {t('auth.otpLabel')}
            </label>
            <div className="relative">
              <KeyRound
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                id="otp-input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="482910"
                {...otpForm.register('code')}
                className="h-11 w-full rounded-md border border-input bg-background pl-10 pr-3 text-sm tracking-widest text-foreground"
              />
            </div>
            {otpForm.formState.errors.code ? (
              <p className="text-xs text-destructive">{otpForm.formState.errors.code.message}</p>
            ) : null}
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setStep('phone');
                setServerError(null);
              }}
            >
              {t('auth.changePhone')}
            </Button>
            <Button type="submit" size="lg" className="flex-1" disabled={isSubmitting}>
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              {isSubmitting ? t('auth.verifying') : t('auth.verifyBtn')}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
