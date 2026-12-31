import type { TicketPriority, TicketStatus } from "../types/ticket";

export const STATUS_OPTIONS: TicketStatus[] = [
    'OPEN',
    'IN_PROGRESS',
    'RESOLVED',
    'CLOSED',
];

export const PRIORITY_OPTIONS: TicketPriority[] = [
    'CRITICAL',
    'HIGH',
    'MEDIUM',
    'LOW',
];

export const STATUS_STYLES: Record<TicketStatus, string> = {
    OPEN: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    IN_PROGRESS: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    RESOLVED: 'bg-emerald-500/15 text-emerald-300 biorder-emerald-500/30',
    CLOSED: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
};

export const PRIORITY_STYLES: Record<TicketPriority, string> = {
    CRITICAL: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    HIGH: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    MEDIUM: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    LOW: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
};

// "IN_PROGRESS" -> "In Progress"
export function formatEnumLabel(value: string): string {
    return value
    .toLowerCase()
    .split('_')
    .map((word)=> word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// Formats ISO LocalDateTime strings for display; handles null safely
export function formatDateTime(iso: string | null): string {
    if (!iso) return '-';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year:  'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
}