// Roster checks and the suggestion algorithm.
// The software only suggests; a human always publishes (decision C9).
// Legal limits warn and can be overridden with a logged reason (C10).

import { ABSENCES, DAY_SHORT, DEMAND, EMPLOYEES, Employee, SHIFTS, ShiftCode, WISHES, emp } from './data';

export type Plan = Record<string, ShiftCode>;

export const key = (empId: string, day: number) => `${empId}:${day}`;

export function isAbsent(empId: string, day: number): boolean {
  return (ABSENCES[empId] ?? []).includes(day);
}

export function wishFor(empId: string, day: number) {
  return WISHES.find((w) => w.emp === empId && w.day === day);
}

export function plannedHours(plan: Plan, empId: string): number {
  let h = 0;
  for (let d = 0; d < 7; d++) {
    const s = plan[key(empId, d)];
    if (s) h += SHIFTS[s].paidHours;
  }
  return h;
}

export function saturdays(plan: Plan, empId: string): number {
  return plan[key(empId, 5)] ? 1 : 0;
}

/** Hours of rest between the shift on `day` and the shift on `day + 1`. */
export function restHours(a: ShiftCode, b: ShiftCode): number {
  return 24 - SHIFTS[a].end + SHIFTS[b].start;
}

export type WarningKind = 'recht' | 'besetzung' | 'qualifikation' | 'wunsch' | 'hinweis';

export interface RosterWarning {
  id: string;
  kind: WarningKind;
  title: string;
  detail: string;
  law?: string;
  cells: string[];
  /** Legal warnings must be fixed or overridden with a reason before publishing. */
  blocking: boolean;
}

export const KIND_LABEL: Record<WarningKind, string> = {
  recht: 'Gesetz',
  besetzung: 'Besetzung',
  qualifikation: 'Qualifikation',
  wunsch: 'Wunsch',
  hinweis: 'Hinweis',
};

const fmtH = (h: number) => h.toLocaleString('de-DE', { maximumFractionDigits: 1 });

export function checkPlan(plan: Plan): RosterWarning[] {
  const out: RosterWarning[] = [];

  for (const e of EMPLOYEES) {
    // Rest period, § 5 ArbZG
    for (let d = 0; d < 6; d++) {
      const a = plan[key(e.id, d)];
      const b = plan[key(e.id, d + 1)];
      if (a && b) {
        const r = restHours(a, b);
        if (r < 11) {
          out.push({
            id: `rest:${e.id}:${d}`,
            kind: 'recht',
            title: `${e.name}: Ruhezeit ${fmtH(r)} Std. statt 11 Std.`,
            detail: `Zwischen ${DAY_SHORT[d]} ${SHIFTS[a].label} (bis ${SHIFTS[a].end}:00) und ${DAY_SHORT[d + 1]} ${SHIFTS[b].label} (ab ${SHIFTS[b].start}:00).`,
            law: '§ 5 ArbZG',
            cells: [key(e.id, d), key(e.id, d + 1)],
            blocking: true,
          });
        }
      }
    }
    // Sunday rest, § 9 ArbZG
    if (plan[key(e.id, 6)]) {
      out.push({
        id: `sunday:${e.id}`,
        kind: 'recht',
        title: `${e.name}: Arbeit am Sonntag`,
        detail: 'Sonntagsarbeit nur mit Ausnahme nach § 10 ArbZG und Ersatzruhetag.',
        law: '§§ 9–11 ArbZG',
        cells: [key(e.id, 6)],
        blocking: true,
      });
    }
    // Weekly hours
    const h = plannedHours(plan, e.id);
    if (h > 48) {
      out.push({
        id: `max48:${e.id}`,
        kind: 'recht',
        title: `${e.name}: ${fmtH(h)} Std. in der Woche`,
        detail: 'Mehr als 48 Std. pro Woche nur mit Ausgleich auf durchschnittlich 8 Std. pro Werktag.',
        law: '§ 3 ArbZG',
        cells: [],
        blocking: true,
      });
    } else if (h > e.weeklyHours) {
      out.push({
        id: `over:${e.id}`,
        kind: 'hinweis',
        title: `${e.name}: ${fmtH(h)} Std. geplant, Soll ${fmtH(e.weeklyHours)} Std.`,
        detail: e.minijob
          ? 'Minijob: Verdienstgrenze und Zeitaufzeichnung prüfen (§ 17 MiLoG).'
          : 'Mehrarbeit ist mitbestimmungspflichtig (§ 87 Abs. 1 Nr. 3 BetrVG).',
        cells: [],
        blocking: false,
      });
    }
    // Wishes
    for (let d = 0; d < 7; d++) {
      const w = wishFor(e.id, d);
      if (w?.kind === 'kann_nicht' && plan[key(e.id, d)]) {
        out.push({
          id: `wish:${e.id}:${d}`,
          kind: 'wunsch',
          title: `${e.name} kann am ${DAY_SHORT[d]} nicht`,
          detail: 'Eingetragener Wunsch. Ein Grund ist nicht nötig und wird nicht angezeigt.',
          cells: [key(e.id, d)],
          blocking: false,
        });
      }
    }
  }

  // Coverage and qualification per shift and day
  for (const code of Object.keys(DEMAND) as ShiftCode[]) {
    DEMAND[code].forEach((dem, d) => {
      if (!dem) return;
      const people = EMPLOYEES.filter((e) => plan[key(e.id, d)] === code);
      if (people.length < dem.min) {
        out.push({
          id: `cov:${code}:${d}`,
          kind: 'besetzung',
          title: `${DAY_SHORT[d]} ${areaShift(code)}: ${people.length} von ${dem.min} Personen`,
          detail: 'Mindestbesetzung nicht erreicht.',
          cells: [],
          blocking: false,
        });
      }
      if (dem.stapler) {
        const n = people.filter((e) => e.quals.includes('stapler')).length;
        if (n < dem.stapler) {
          out.push({
            id: `qual:${code}:${d}`,
            kind: 'qualifikation',
            title: `${DAY_SHORT[d]} ${areaShift(code)}: ${n} von ${dem.stapler} mit Staplerschein`,
            detail: 'Qualifikation fehlt in dieser Schicht.',
            cells: people.map((e) => key(e.id, d)),
            blocking: false,
          });
        }
      }
    });
  }

  const order: WarningKind[] = ['recht', 'qualifikation', 'besetzung', 'wunsch', 'hinweis'];
  return out.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
}

export function areaShift(code: ShiftCode): string {
  return code === 'T' ? 'Touren' : `Lager ${SHIFTS[code].label}`;
}

function restOk(plan: Plan, e: Employee, d: number, code: ShiftCode): boolean {
  const prev = d > 0 ? plan[key(e.id, d - 1)] : undefined;
  const next = d < 6 ? plan[key(e.id, d + 1)] : undefined;
  if (prev && restHours(prev, code) < 11) return false;
  if (next && restHours(code, next) < 11) return false;
  return true;
}

/**
 * Fill open slots from demand, qualification, contracted hours, absences,
 * wishes and rest periods. Manual entries are kept as they are; the planner
 * decides about them.
 */
export function suggest(current: Plan): { plan: Plan; added: number } {
  const plan: Plan = { ...current };
  let added = 0;
  const codes: ShiftCode[] = ['F', 'S', 'T'];

  // Saturday first: it has the fewest volunteers and must be shared fairly.
  for (const d of [5, 0, 1, 2, 3, 4]) {
    for (const code of codes) {
      const dem = DEMAND[code][d];
      if (!dem) continue;
      const area = SHIFTS[code].area;
      const assigned = () => EMPLOYEES.filter((e) => plan[key(e.id, d)] === code);

      while (assigned().length < dem.min) {
        const needStapler = dem.stapler
          ? assigned().filter((e) => e.quals.includes('stapler')).length < dem.stapler
          : false;
        const candidates = EMPLOYEES.filter(
          (e) =>
            e.area === area &&
            !plan[key(e.id, d)] &&
            !isAbsent(e.id, d) &&
            wishFor(e.id, d)?.kind !== 'kann_nicht' &&
            plannedHours(plan, e.id) + SHIFTS[code].paidHours <= e.weeklyHours + 0.01 &&
            restOk(plan, e, d, code),
        );
        if (!candidates.length) break;
        const score = (e: Employee) => {
          let s = plannedHours(plan, e.id) / e.weeklyHours; // fill evenly
          if (needStapler && e.quals.includes('stapler')) s -= 2;
          if (needStapler && !e.quals.includes('stapler')) s += 2;
          const w = wishFor(e.id, d);
          if (w?.kind === 'gern' && (!w.shift || w.shift === code)) s -= 1.5;
          if (d === 5) s += saturdayCount(plan, e.id) * 0.5; // spread Saturdays fairly
          return s;
        };
        candidates.sort((a, b) => score(a) - score(b) || a.name.localeCompare(b.name));
        plan[key(candidates[0].id, d)] = code;
        added++;
      }
    }
  }
  return { plan, added };
}

function saturdayCount(plan: Plan, empId: string): number {
  // In a real system this would look back over several weeks.
  const history: Record<string, number> = { florian: 2, tobias: 1, jonas: 2, mehmet: 1 };
  return (history[empId] ?? 0) + saturdays(plan, empId);
}

export function employeeName(id: string): string {
  return emp(id).name;
}
