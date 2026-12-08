import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, OctagonAlert, type LucideIcon } from 'lucide-react';
import { cn } from '../../utils/cn';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

export interface AlertBannerProps {
  tone?: AlertTone;
  title: ReactNode;
  children?: ReactNode;
  /** Acción a la derecha (p. ej. un botón). */
  action?: ReactNode;
  icon?: LucideIcon;
  /** `status` para avisos que cambian en vivo; `note` (por defecto) para avisos fijos. */
  role?: 'note' | 'status' | 'alert';
  className?: string;
}

const TONES: Record<AlertTone, { box: string; icon: LucideIcon }> = {
  info: { box: 'border-info-200 bg-info-50 text-info-700', icon: Info },
  success: { box: 'border-success-600/30 bg-success-50 text-success-700', icon: CheckCircle2 },
  warning: { box: 'border-warning-500/40 bg-warning-50 text-warning-700', icon: AlertTriangle },
  danger: { box: 'border-danger-600/30 bg-danger-50 text-danger-text', icon: OctagonAlert },
};

/** Aviso con color + icono + texto (nunca solo color). */
export function AlertBanner({ tone = 'info', title, children, action, icon, role = 'note', className }: AlertBannerProps) {
  const meta = TONES[tone];
  const Icon = icon ?? meta.icon;
  return (
    <div role={role} className={cn('flex flex-wrap items-start gap-3 rounded-lg border px-3.5 py-3 text-[13px]', meta.box, className)}>
      <Icon size={18} className="mt-px shrink-0" aria-hidden="true" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-semibold">{title}</span>
        {children && <div className="text-ink-2">{children}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
