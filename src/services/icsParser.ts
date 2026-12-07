import { Event, RecurrenceRule } from '../types';

function unfoldIcsLines(raw: string): string[] {
  const normalized = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = normalized.split('\n');
  const unfolded: string[] = [];

  for (const line of lines) {
    if ((line.startsWith(' ') || line.startsWith('\t')) && unfolded.length > 0) {
      unfolded[unfolded.length - 1] += line.slice(1);
    } else {
      unfolded.push(line);
    }
  }
  return unfolded;
}

function unescapeIcsText(val: string): string {
  return val
    .replace(/\\n/gi, '\n')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/\\\\/g, '\\')
    .trim();
}

function parseIcsDate(rawValue: string): { date: Date; isAllDay: boolean } | null {
  const value = rawValue.trim();

  // YYYYMMDD (all-day)
  if (/^\d{8}$/.test(value)) {
    const y = Number(value.slice(0, 4));
    const m = Number(value.slice(4, 6)) - 1;
    const d = Number(value.slice(6, 8));
    return { date: new Date(y, m, d, 0, 0, 0, 0), isAllDay: true };
  }

  // YYYYMMDDTHHMMSSZ or YYYYMMDDTHHMMSS
  const match = value.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z)?$/);
  if (match) {
    const [, y, m, d, hh, mm, ss, isUtc] = match;
    const date = isUtc
      ? new Date(Date.UTC(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), Number(ss)))
      : new Date(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), Number(ss));
    return { date, isAllDay: false };
  }

  const fallback = new Date(value);
  if (!Number.isNaN(fallback.getTime())) {
    return { date: fallback, isAllDay: false };
  }
  return null;
}

function parseRRule(rawRule?: string): RecurrenceRule {
  if (!rawRule) return 'none';
  const upper = rawRule.toUpperCase();
  if (upper.includes('FREQ=DAILY')) return 'daily';
  if (upper.includes('FREQ=WEEKLY')) return 'weekly';
  if (upper.includes('FREQ=MONTHLY')) return 'monthly';
  return 'none';
}

export function parseIcsContent(
  icsText: string,
  options: {
    sourceName: string;
    layerId: string;
    color?: string;
  }
): Event[] {
  const lines = unfoldIcsLines(icsText);
  const events: Event[] = [];
  let inEvent = false;
  let current: Record<string, string> = {};
  const nowISO = new Date().toISOString();

  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') {
      inEvent = true;
      current = {};
      continue;
    }

    if (line === 'END:VEVENT') {
      inEvent = false;
      const startParsed = current.DTSTART ? parseIcsDate(current.DTSTART) : null;
      if (startParsed) {
        const endParsed = current.DTEND ? parseIcsDate(current.DTEND) : null;
        const start = startParsed.date;
        let end = endParsed
          ? endParsed.date
          : new Date(start.getTime() + (startParsed.isAllDay ? 24 : 1) * 60 * 60 * 1000);

        if (end <= start) {
          end = new Date(start.getTime() + 60 * 60 * 1000);
        }

        const crossesMidnight =
          !startParsed.isAllDay &&
          (start.getFullYear() !== end.getFullYear() ||
            start.getMonth() !== end.getMonth() ||
            start.getDate() !== end.getDate());

        const uid = current.UID?.trim();
        const title = unescapeIcsText(current.SUMMARY || 'Untitled Event');
        const externalId = uid
          ? `ics:${uid}`
          : `ics:${title.toLowerCase()}:${start.toISOString()}`;

        events.push({
          id: `ext-ics-${Math.abs(hashString(externalId))}-${events.length}`,
          externalId,
          sourceCalendar: options.sourceName,
          title,
          description: current.DESCRIPTION ? unescapeIcsText(current.DESCRIPTION) : undefined,
          startTime: start.toISOString(),
          endTime: end.toISOString(),
          isAllDay: startParsed.isAllDay,
          type: crossesMidnight ? 'overnight' : 'standard',
          recurrence: parseRRule(current.RRULE),
          layerId: options.layerId,
          color: options.color || '#6366f1',
          createdAt: nowISO,
          updatedAt: nowISO,
        });
      }
      continue;
    }

    if (!inEvent) continue;

    const colonIdx = line.indexOf(':');
    if (colonIdx <= 0) continue;

    const rawKey = line.slice(0, colonIdx);
    const key = rawKey.split(';')[0].toUpperCase();
    const val = line.slice(colonIdx + 1);
    current[key] = val;
  }

  return events;
}

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

export function deduplicateImportedEvents(
  existingEvents: Event[],
  incomingEvents: Event[]
): { uniqueToAdd: Event[]; skippedCount: number } {
  const existingExternalIds = new Set<string>();
  const existingSignatures = new Set<string>();

  for (const ev of existingEvents) {
    if (ev.externalId) existingExternalIds.add(ev.externalId);
    existingSignatures.add(
      `${ev.title.trim().toLowerCase()}|${ev.startTime.slice(0, 16)}|${ev.endTime.slice(0, 16)}`
    );
  }

  const uniqueToAdd: Event[] = [];
  let skippedCount = 0;

  for (const incoming of incomingEvents) {
    const sig = `${incoming.title.trim().toLowerCase()}|${incoming.startTime.slice(0, 16)}|${incoming.endTime.slice(0, 16)}`;
    if (
      (incoming.externalId && existingExternalIds.has(incoming.externalId)) ||
      existingSignatures.has(sig)
    ) {
      skippedCount += 1;
      continue;
    }
    if (incoming.externalId) existingExternalIds.add(incoming.externalId);
    existingSignatures.add(sig);
    uniqueToAdd.push(incoming);
  }

  return { uniqueToAdd, skippedCount };
}
