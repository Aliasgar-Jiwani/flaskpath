import { CheckCircle2, Circle, CircleDot } from 'lucide-react';
import { STATUS_LABEL, type TicketStatus } from '../lib/progress';

export function StatusMark({ status, size = 18 }: { status: TicketStatus; size?: number }) {
  const Icon = status === 'passed' ? CheckCircle2 : status === 'started' ? CircleDot : Circle;
  return (
    <span className={`status-mark status-mark--${status}`}>
      <Icon size={size} aria-hidden="true" />
      <span>{STATUS_LABEL[status]}</span>
    </span>
  );
}
