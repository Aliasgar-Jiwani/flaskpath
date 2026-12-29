import { formatDay } from '../lib/progress';

/** Office rubber stamp shown when every check on a ticket passes. */
export function PassStamp({ date, animate = false }: { date?: string; animate?: boolean }) {
  const day = formatDay(date);
  return (
    <span className={`stamp ${animate ? 'stamp--press' : ''}`}>
      <strong>Passed</strong>
      {day && <span>{day}</span>}
    </span>
  );
}
