import { CheckCircle2, CreditCard, ShieldCheck, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useCurrency } from '@/hooks/useCurrency';
import type { OrderRecord } from '@/types/domain';

interface RazorpayCheckoutPanelProps {
  order: OrderRecord;
  isConfirming: boolean;
  onConfirmSandboxPayment: () => void;
  onCancel: () => void;
}

export function RazorpayCheckoutPanel({
  order,
  isConfirming,
  onConfirmSandboxPayment,
  onCancel,
}: RazorpayCheckoutPanelProps) {
  const { t } = useTranslation();
  const { format } = useCurrency();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="razorpay-sandbox-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-border bg-background shadow-xl">
        <div className="flex items-center justify-between border-b border-border bg-secondary px-5 py-4 text-secondary-foreground">
          <div className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" aria-hidden="true" />
            <div>
              <p className="text-xs opacity-80">Craft Marketplace · INR</p>
              <h2 id="razorpay-sandbox-title" className="text-base font-bold">
                {t('checkout.sandboxTitle')}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close payment dialog"
            className="rounded p-1 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
            <div>
              <p className="text-xs text-muted-foreground">Order {order.orderId}</p>
              <p className="font-mono text-[11px] text-muted-foreground">{order.razorpayOrderId}</p>
            </div>
            <p className="text-xl font-bold text-foreground">{format(order.totalMinor)}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge variant="verified" className="gap-1">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              INR Domestic
            </Badge>
            <Badge variant="outline" className="uppercase">
              {order.paymentMethod.replace('razorpay_', '')}
            </Badge>
          </div>

          <p className="text-xs leading-relaxed text-muted-foreground">
            {t('checkout.sandboxBody')}
          </p>

          <div className="space-y-2 pt-2">
            <Button
              type="button"
              size="lg"
              variant="verified"
              className="w-full"
              disabled={isConfirming}
              onClick={onConfirmSandboxPayment}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {t('checkout.simulateSuccess')} ({format(order.totalMinor)})
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="w-full"
              disabled={isConfirming}
              onClick={onCancel}
            >
              {t('checkout.simulateCancel')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
