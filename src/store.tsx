// Shared in-memory demo state, so that actions in one screen show up in the
// others (e.g. stamping at the terminal appears in the employee app).
// Nothing leaves the browser; a reload resets the demo.

import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_PLAN, LEAD, PLAN_WEEK, ShiftCode, dayDate, fmtDate } from './data';
import { Plan, key } from './roster';

export type PunchType = 'kommen' | 'pause' | 'pause_ende' | 'gehen';
export type Channel = 'App' | 'Terminal' | 'Vorgesetzte' | 'Papier';

export interface Punch {
  type: PunchType;
  at: Date;
  via: Channel;
  by?: string;
}

export type StopStatus = 'offen' | 'angekommen' | 'erledigt' | 'problem';
export interface StopState {
  status: StopStatus;
  at?: Date;
  proof?: string;
  problem?: string;
  via?: Channel;
}

export interface LogEntry {
  at: Date;
  who: string;
  text: string;
}

export interface Notice {
  id: string;
  emp: string;
  text: string;
  read: boolean;
}

interface Published {
  at: Date;
  by: string;
}

interface DemoState {
  now: Date;
  punches: Record<string, Punch[]>;
  stops: Record<string, StopState>;
  tasksDone: Record<string, boolean>;
  plan: Plan;
  published: Published | null;
  overrides: Record<string, string>;
  shortNotice: Record<string, true>;
  notices: Notice[];
  log: LogEntry[];
  leaveRequests: { emp: string; from: string; to: string; at: Date }[];
  leaveDecisions: Record<number, 'genehmigt' | 'abgelehnt'>;
  approved: Record<string, true>;
}

interface DemoApi extends DemoState {
  punch: (empId: string, type: PunchType, via: Channel, by?: string) => void;
  setStop: (stopId: string, s: StopState) => void;
  toggleTask: (id: string) => void;
  setPlan: (plan: Plan) => void;
  setShift: (empId: string, day: number, code: ShiftCode | null) => void;
  publish: () => void;
  override: (warningId: string, reason: string) => void;
  readNotice: (id: string) => void;
  requestLeave: (empId: string, from: string, to: string) => void;
  addLog: (who: string, text: string) => void;
  decideLeave: (index: number, decision: 'genehmigt' | 'abgelehnt') => void;
  approve: (ids: string[]) => void;
  reset: () => void;
}

const Ctx = createContext<DemoApi | null>(null);

/** Demo clock: Monday 30.11.2026, starting 05:52 and running in real time. */
const DEMO_START = new Date(2026, 10, 30, 5, 52, 0);
const at = (h: number, m: number) => new Date(2026, 10, 30, h, m, 0);

function initial(): DemoState {
  return {
    now: DEMO_START,
    // A few early-shift colleagues have already arrived.
    punches: {
      florian: [{ type: 'kommen', at: at(5, 41), via: 'Terminal' }],
      piotr: [{ type: 'kommen', at: at(5, 46), via: 'Terminal' }],
      julia: [{ type: 'kommen', at: at(5, 49), via: 'App' }],
    },
    stops: {},
    tasksDone: {},
    plan: { ...INITIAL_PLAN },
    published: null,
    overrides: {},
    shortNotice: {},
    notices: [],
    log: [],
    leaveRequests: [{ emp: 'florian', from: '2026-12-21', to: '2026-12-23', at: new Date(2026, 10, 27, 15, 12) }],
    leaveDecisions: {},
    approved: {},
  };
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(initial);
  const [t0, setT0] = useState(() => Date.now());

  useEffect(() => {
    const iv = setInterval(() => {
      setState((s) => ({ ...s, now: new Date(DEMO_START.getTime() + (Date.now() - t0)) }));
    }, 1000);
    return () => clearInterval(iv);
  }, [t0]);

  const addLog = useCallback((who: string, text: string) => {
    setState((s) => ({ ...s, log: [{ at: s.now, who, text }, ...s.log] }));
  }, []);

  const api = useMemo<DemoApi>(
    () => ({
      ...state,
      addLog,
      punch: (empId, type, via, by) =>
        setState((s) => ({
          ...s,
          punches: { ...s.punches, [empId]: [...(s.punches[empId] ?? []), { type, at: s.now, via, by }] },
          log: by
            ? [{ at: s.now, who: by, text: `Zeit erfasst für Mitarbeiter (${PUNCH_LABEL[type]}, ${via})` }, ...s.log]
            : s.log,
        })),
      setStop: (stopId, st) => setState((s) => ({ ...s, stops: { ...s.stops, [stopId]: st } })),
      toggleTask: (id) => setState((s) => ({ ...s, tasksDone: { ...s.tasksDone, [id]: !s.tasksDone[id] } })),
      setPlan: (plan) => setState((s) => ({ ...s, plan })),
      setShift: (empId, day, code) =>
        setState((s) => {
          const k = key(empId, day);
          const plan = { ...s.plan };
          if (code) plan[k] = code;
          else delete plan[k];
          if (!s.published) return { ...s, plan };
          // After publishing, every change is marked short-notice and the person is informed.
          return {
            ...s,
            plan,
            shortNotice: { ...s.shortNotice, [k]: true },
            notices: [
              ...s.notices,
              { id: `${k}:${s.now.getTime()}`, emp: empId, text: noticeText(day, code), read: false },
            ],
            log: [{ at: s.now, who: LEAD.name, text: `Kurzfristige Planänderung (${DAY_NAMES[day]}), Person wird informiert` }, ...s.log],
          };
        }),
      publish: () =>
        setState((s) => ({
          ...s,
          published: { at: s.now, by: LEAD.name },
          log: [{ at: s.now, who: LEAD.name, text: `Dienstplan KW ${PLAN_WEEK} veröffentlicht` }, ...s.log],
        })),
      override: (id, reason) =>
        setState((s) => ({
          ...s,
          overrides: { ...s.overrides, [id]: reason },
          log: [{ at: s.now, who: LEAD.name, text: `Warnung übergangen: „${reason}“` }, ...s.log],
        })),
      readNotice: (id) =>
        setState((s) => ({ ...s, notices: s.notices.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
      requestLeave: (empId, from, to) =>
        setState((s) => ({ ...s, leaveRequests: [...s.leaveRequests, { emp: empId, from, to, at: s.now }] })),
      decideLeave: (i, decision) =>
        setState((s) => ({
          ...s,
          leaveDecisions: { ...s.leaveDecisions, [i]: decision },
          log: [{ at: s.now, who: LEAD.name, text: `Urlaubsantrag ${decision}` }, ...s.log],
        })),
      approve: (ids) =>
        setState((s) => ({
          ...s,
          approved: { ...s.approved, ...Object.fromEntries(ids.map((id) => [id, true as const])) },
          log: [{ at: s.now, who: LEAD.name, text: `Arbeitszeiten freigegeben (${ids.length})` }, ...s.log],
        })),
      reset: () => {
        setT0(Date.now());
        setState(initial());
      },
    }),
    [state, addLog],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useDemo(): DemoApi {
  const c = useContext(Ctx);
  if (!c) throw new Error('DemoProvider missing');
  return c;
}

export const PUNCH_LABEL: Record<PunchType, string> = {
  kommen: 'Kommen',
  pause: 'Pause',
  pause_ende: 'Pause beendet',
  gehen: 'Gehen',
};

const DAY_NAMES = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const SHIFT_NAMES: Record<ShiftCode, string> = { F: 'Früh 06:00–14:00', S: 'Spät 14:00–22:00', T: 'Tour 07:00–15:00' };

function noticeText(day: number, code: ShiftCode | null): string {
  const when = `${DAY_NAMES[day]}, ${fmtDate(dayDate(day))}`;
  return code
    ? `Dein Dienst am ${when} wurde kurzfristig geändert: ${SHIFT_NAMES[code]}.`
    : `Dein Dienst am ${when} entfällt. Du hast an diesem Tag frei.`;
}

export type WorkStatus = 'aus' | 'arbeitet' | 'pause' | 'gegangen';

export function workStatus(punches: Punch[] | undefined): WorkStatus {
  const last = punches?.[punches.length - 1];
  if (!last) return 'aus';
  if (last.type === 'kommen' || last.type === 'pause_ende') return 'arbeitet';
  if (last.type === 'pause') return 'pause';
  return 'gegangen';
}

/** Worked minutes today, excluding breaks. */
export function workedMinutes(punches: Punch[] | undefined, now: Date): number {
  if (!punches?.length) return 0;
  let total = 0;
  let since: Date | null = null;
  for (const p of punches) {
    if (p.type === 'kommen' || p.type === 'pause_ende') since = p.at;
    else if (since) {
      total += p.at.getTime() - since.getTime();
      since = null;
    }
  }
  if (since) total += now.getTime() - since.getTime();
  return Math.floor(total / 60000);
}

export function fmtMinutes(m: number): string {
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} Std.`;
}
