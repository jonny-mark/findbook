import { STATUS_LABEL, STATUS_TONE } from '@/lib/status';
import type { OrderStatus } from '@/lib/types';

export function StatusPill({ status, className = '' }: { status: OrderStatus; className?: string }) {
  return (
    <span className={`pill ${STATUS_TONE[status]} ${className}`}>
      <span className="block h-[5px] w-[5px] rounded-full bg-current opacity-70" />
      {STATUS_LABEL[status]}
    </span>
  );
}
