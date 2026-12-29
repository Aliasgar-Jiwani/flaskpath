import { getTicketContent } from '../content';
import { ALL_TICKET_STUBS, UNITS } from '../content/units';
import type { AppState, TicketStub, UnitDefinition } from '../types/curriculum';

export type TicketStatus = 'passed' | 'started' | 'new';

export const TOTAL_TICKETS = ALL_TICKET_STUBS.length;

export const STATUS_LABEL: Record<TicketStatus, string> = {
  passed: 'Passed',
  started: 'In progress',
  new: 'Not started',
};

export function ticketStatus(state: AppState, ticketId: string): TicketStatus {
  const progress = state.tickets[ticketId];
  if (progress?.completed) return 'passed';
  // Older saves stored the untouched starter code as soon as a ticket was opened.
  const edited = progress?.code !== undefined && progress.code !== getTicketContent(ticketId)?.starterCode;
  if (edited || progress?.predictChecked) return 'started';
  return 'new';
}

export function countPassed(state: AppState, tickets: TicketStub[] = ALL_TICKET_STUBS): number {
  return tickets.filter((t) => state.tickets[t.id]?.completed).length;
}

/**
 * The one ticket to offer next: the last one opened if it is unfinished,
 * otherwise the next unfinished one after it, otherwise the first unfinished one.
 * Returns undefined when every ticket has passed.
 */
export function getNextTicket(state: AppState): TicketStub | undefined {
  const lastIndex = Math.max(
    0,
    ALL_TICKET_STUBS.findIndex((t) => t.id === state.lastTicketId),
  );
  const isOpen = (t: TicketStub) => !state.tickets[t.id]?.completed;
  return ALL_TICKET_STUBS.slice(lastIndex).find(isOpen) ?? ALL_TICKET_STUBS.find(isOpen);
}

export function getNeighbours(ticketId: string): { prev?: TicketStub; next?: TicketStub } {
  const index = ALL_TICKET_STUBS.findIndex((t) => t.id === ticketId);
  if (index < 0) return {};
  return { prev: ALL_TICKET_STUBS[index - 1], next: ALL_TICKET_STUBS[index + 1] };
}

export function getUnitOf(ticket: TicketStub): UnitDefinition {
  return UNITS.find((u) => u.id === ticket.unitId) ?? UNITS[0];
}

export function formatDay(iso?: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Lets the Home board play the pinning animation once for the ticket that was just passed. */
let justPassedId: string | null = null;

export function markJustPassed(ticketId: string): void {
  justPassedId = ticketId;
}

export function readJustPassed(): string | null {
  return justPassedId;
}

export function clearJustPassed(): void {
  justPassedId = null;
}
