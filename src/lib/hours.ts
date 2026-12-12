import type { Day, OpeningHours } from "./config";

// Horarios de cada sucursal, leídos de la misma respuesta pública de Gourmetify
// que la carta (`org.businessHours` y `org.specialHoursNotice`).
// Archivo puro: sin fetch ni Next.js, para poder probarlo solo.

/** Próximo horario especial (feriado, evento): Gourmetify publica solo uno, dentro de los 7 días siguientes. */
export type HoursNotice = {
  date: string; // "YYYY-MM-DD"
  label: string; // "Jue 25/12 · Navidad"
  isClosed: boolean;
  shifts: { opens: string; closes: string }[];
};

// Gourmetify guarda la semana con el domingo en el índice 0
const DAYS_BY_INDEX: Day[] = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
// En la página la semana empieza el lunes
const WEEK: Day[] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const SHORT: Record<Day, string> = {
  Monday: "lun",
  Tuesday: "mar",
  Wednesday: "mié",
  Thursday: "jue",
  Friday: "vie",
  Saturday: "sáb",
  Sunday: "dom",
};

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const YMD = /^(\d{4})-(\d{2})-(\d{2})$/;

type Shift = { opens: string; closes: string };
type RawDay = {
  open?: unknown;
  close?: unknown;
  open2?: unknown;
  close2?: unknown;
  isClosed?: unknown;
  hasSecondShift?: unknown;
};

const time = (v: unknown) => (typeof v === "string" && HHMM.test(v) ? v : null);

/** Turnos de un día; null si el dato no se entiende. Un día cerrado devuelve []. */
function shiftsOf(raw: unknown): Shift[] | null {
  if (!raw || typeof raw !== "object") return null;
  const d = raw as RawDay;
  if (d.isClosed === true) return [];
  const opens = time(d.open);
  const closes = time(d.close);
  if (!opens || !closes) return null;
  const shifts = [{ opens, closes }];
  if (d.hasSecondShift === true) {
    const opens2 = time(d.open2);
    const closes2 = time(d.close2);
    if (!opens2 || !closes2) return null;
    shifts.push({ opens: opens2, closes: closes2 });
  }
  return shifts;
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Lun a jue", "Lun, mié y jue", "Mar y dom", "Lun y mié a vie". */
export function daysLabel(days: readonly Day[]): string {
  const idx = days.map((d) => WEEK.indexOf(d)).sort((a, b) => a - b);
  const parts: string[] = [];
  for (let i = 0; i < idx.length; ) {
    let j = i;
    while (j + 1 < idx.length && idx[j + 1] === idx[j] + 1) j++;
    if (j - i >= 2) parts.push(`${SHORT[WEEK[idx[i]]]} a ${SHORT[WEEK[idx[j]]]}`);
    else for (let k = i; k <= j; k++) parts.push(SHORT[WEEK[idx[k]]]);
    i = j + 1;
  }
  const text = parts.length > 1 ? `${parts.slice(0, -1).join(", ")} y ${parts[parts.length - 1]}` : parts[0] ?? "";
  return capitalize(text);
}

/**
 * Convierte `businessHours` de Gourmetify al formato de la página.
 * Agrupa los días con el mismo horario. Devuelve null si falta o no se entiende,
 * para que se use el horario de respaldo de config.ts.
 */
export function parseBusinessHours(raw: unknown): OpeningHours[] | null {
  if (!Array.isArray(raw) || raw.length !== 7) return null;
  const byDay = new Map<Day, Shift[]>();
  for (let i = 0; i < 7; i++) {
    const s = shiftsOf(raw[i]);
    if (s === null) return null;
    byDay.set(DAYS_BY_INDEX[i], s);
  }
  if ([...byDay.values()].every((s) => s.length === 0)) return null; // todo cerrado: dato sin cargar

  const groups = new Map<string, { days: Day[]; shifts: Shift[] }>();
  for (const day of WEEK) {
    const shifts = byDay.get(day)!;
    const key = JSON.stringify(shifts);
    const g = groups.get(key);
    if (g) g.days.push(day);
    else groups.set(key, { days: [day], shifts });
  }
  return [...groups.values()].map((g) => ({ label: daysLabel(g.days), days: g.days, shifts: g.shifts }));
}

/** Aviso del próximo horario especial, o null. `today` ("YYYY-MM-DD", hora de Argentina) descarta fechas pasadas. */
export function parseNotice(raw: unknown, today?: string): HoursNotice | null {
  if (!raw || typeof raw !== "object") return null;
  const n = raw as RawDay & { date?: unknown; name?: unknown };
  const m = typeof n.date === "string" ? YMD.exec(n.date) : null;
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d, 12));
  // Date.UTC corrige fechas imposibles (31/2 pasa a 3/3): si cambió, la fecha no existe
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return null;
  if (today && (n.date as string) < today) return null;
  const shifts = shiftsOf(n);
  if (shifts === null) return null;
  const name = typeof n.name === "string" ? n.name.trim().slice(0, 60) : "";
  const day = capitalize(SHORT[DAYS_BY_INDEX[date.getUTCDay()]]);
  const label = `${day} ${Number(m[3])}/${Number(m[2])}${name ? ` · ${name}` : ""}`;
  return { date: n.date as string, label, isClosed: shifts.length === 0, shifts };
}

/** 23:59 se lee como medianoche. */
const show = (t: string) => (t === "23:59" ? "00:00" : t);

export const formatShiftList = (shifts: readonly Shift[]) =>
  shifts.length === 0 ? "Cerrado" : shifts.map((s) => `${show(s.opens)}–${show(s.closes)}`).join(" / ");
