type Field = "year" | "month" | "day" | "hour" | "minute" | "second";
type Parts = Record<Field, number>;

export const COMMON_ZONES = [
  "UTC", "America/Los_Angeles", "America/Denver", "America/Chicago",
  "America/New_York", "America/Sao_Paulo", "Europe/London", "Europe/Paris",
  "Europe/Berlin", "Africa/Johannesburg", "Asia/Dubai", "Asia/Kolkata",
  "Asia/Singapore", "Asia/Tokyo", "Australia/Sydney", "Pacific/Auckland",
];

export const localZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

export function allZones(): string[] {
  const all = typeof Intl.supportedValuesOf === "function"
    ? Intl.supportedValuesOf("timeZone")
    : COMMON_ZONES;
  return [...new Set(["UTC", localZone, ...COMMON_ZONES, ...all])];
}

function dateParts(date: Date, timeZone: string): Parts {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const out: Partial<Parts> = {};
  for (const p of parts) {
    if (p.type !== "literal" && p.type in out === false) {
      out[p.type as Field] = Number(p.value);
    }
  }
  return out as Parts;
}

export function formatInZone(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat(undefined, {
    timeZone,
    dateStyle: "full",
    timeStyle: "long",
  }).format(date);
}

/** Interpret a datetime-local string as wall-clock time in `timeZone`. */
export function parseLocalDateTime(value: string, timeZone: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);
  if (!m) throw new Error("Enter a valid date and time.");

  const [year, month, day, hour, minute, second] = m.slice(1).map((p) => Number(p || 0));
  const wantedUtc = Date.UTC(year, month - 1, day, hour, minute, second);

  const check = new Date(wantedUtc);
  if (
    check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day || check.getUTCHours() !== hour ||
    check.getUTCMinutes() !== minute || check.getUTCSeconds() !== second
  ) {
    throw new Error("That date and time is not valid.");
  }

  let candidate = wantedUtc;
  for (let i = 0; i < 4; i++) {
    const a = dateParts(new Date(candidate), timeZone);
    const actualUtc = Date.UTC(a.year, a.month - 1, a.day, a.hour, a.minute, a.second);
    const diff = wantedUtc - actualUtc;
    if (diff === 0) return new Date(candidate);
    candidate += diff;
  }
  throw new Error(
    "This local time does not exist in that timezone, often because clocks move forward for daylight saving time.",
  );
}

export interface ParsedTimestamp {
  date: Date;
  unit: "seconds" | "milliseconds";
}

/** Seconds vs milliseconds is inferred from magnitude. */
export function parseTimestamp(text: string): ParsedTimestamp {
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text)) {
    throw new Error("Enter a numeric Unix timestamp.");
  }
  const value = Number(text);
  const unit = Math.abs(value) >= 1e11 ? "milliseconds" : "seconds";
  const date = new Date(unit === "milliseconds" ? value : value * 1000);
  if (!Number.isFinite(value) || Number.isNaN(date.getTime())) {
    throw new Error("That timestamp is outside the supported date range.");
  }
  return { date, unit };
}

export const unixSeconds = (d: Date) => d.getTime() / 1000;
export const prettyZone = (z: string) => z.replaceAll("_", " ");
