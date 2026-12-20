import { format, formatDistanceToNowStrict, parseISO } from "date-fns";
import { id as localeId } from "date-fns/locale";

const TIMEZONE = "Asia/Jakarta";

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? parseISO(value) : value;
  return format(date, "dd MMM yyyy", { locale: localeId });
}

export function formatShortDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? parseISO(value) : value;
  return format(date, "dd MMM", { locale: localeId });
}

export function formatTime(time: string | null | undefined): string {
  if (!time) return "—";
  return time.slice(0, 5).replace(":", ".");
}

export function formatDateTimeWIB(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? parseISO(value) : value;
  const datePart = new Intl.DateTimeFormat("id-ID", {
    timeZone: TIMEZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
  const timePart = new Intl.DateTimeFormat("id-ID", {
    timeZone: TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(date)
    .replace(":", ".");
  return `${datePart} • ${timePart} WIB`;
}

export function formatClockWIB(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? parseISO(value) : value;
  return (
    new Intl.DateTimeFormat("id-ID", {
      timeZone: TIMEZONE,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
      .format(date)
      .replace(":", ".") + " WIB"
  );
}

export function formatEventDate(date: string, time?: string | null): string {
  const d = formatDate(date);
  return time ? `${d} • ${formatTime(time)} WIB` : d;
}

export function relativeTime(value: string): string {
  try {
    return formatDistanceToNowStrict(parseISO(value), {
      addSuffix: true,
      locale: localeId,
    });
  } catch {
    return "";
  }
}

export function maskPhone(phone: string | null | undefined): string {
  if (!phone) return "08••-••••-•123";
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8) return "08••-••••-•123";
  return `${digits.slice(0, 4)}••-••••-•${digits.slice(-3)}`;
}

export function formatPhone(phone: string | null | undefined): string {
  if (!phone) return "08••-••••-•123";
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8) return phone;
  return `${digits.slice(0, 4)}-${digits.slice(4, 8)}-${digits.slice(8)}`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function greeting(): string {
  const hour = Number(
    new Intl.DateTimeFormat("id-ID", {
      timeZone: TIMEZONE,
      hour: "2-digit",
      hour12: false,
    }).format(new Date()),
  );
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

export function todayLong(): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: TIMEZONE,
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date());
}

export function todayISO(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function isValidISODate(value: string | null | undefined): boolean {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isValidDateRange(dateFrom: string, dateTo: string, maxDate = todayISO()): boolean {
  return (
    isValidISODate(dateFrom) &&
    isValidISODate(dateTo) &&
    dateFrom <= dateTo &&
    dateTo <= maxDate
  );
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
