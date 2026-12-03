import { CURRENT_WEEK, DAY_SHORT, PLAN_WEEK, SHIFTS, TODAY, dayDate, fmtDate, shiftTime } from '../data';
import { isAbsent, key } from '../roster';
import { useDemo } from '../store';
import { Badge } from './ui';

function Row({ label, date, code, today, short }: { label: string; date: Date; code: string | null; today?: boolean; short?: boolean }) {
  const def = code && code in SHIFTS ? SHIFTS[code as keyof typeof SHIFTS] : null;
  return (
    <li className={`week-row ${today ? 'is-today' : ''}`}>
      <span className="wr-day">
        <b>{label}</b> <span className="muted">{fmtDate(date)}</span>
      </span>
      <span className="wr-shift">
        {def ? (
          <span className={`shift-chip shift-${def.code}`}>
            {def.label} {shiftTime(def)}
          </span>
        ) : code === 'abw' ? (
          <span className="muted">abwesend</span>
        ) : (
          <span className="muted">frei</span>
        )}
        {short && <Badge tone="warn">kurzfristig</Badge>}
      </span>
    </li>
  );
}

/** One person's own roster: this week and, once published, next week. */
export default function MyWeek({ empId }: { empId: string }) {
  const { plan, published, shortNotice, today } = useDemo();
  const cur = [today[empId] ?? null, ...(CURRENT_WEEK[empId] ?? []).slice(1)];
  return (
    <div className="my-week">
      <h4>Diese Woche · KW 49</h4>
      <ul className="week-list">
        {DAY_SHORT.map((d, i) => {
          const date = new Date(TODAY);
          date.setDate(date.getDate() + i);
          return <Row key={d} label={d} date={date} code={cur[i] ?? null} today={i === 0} />;
        })}
      </ul>
      <h4>Nächste Woche · KW {PLAN_WEEK}</h4>
      {published ? (
        <ul className="week-list">
          {DAY_SHORT.map((d, i) => (
            <Row
              key={d}
              label={d}
              date={dayDate(i)}
              code={isAbsent(empId, i) ? 'abw' : plan[key(empId, i)] ?? null}
              short={!!shortNotice[key(empId, i)]}
            />
          ))}
        </ul>
      ) : (
        <p className="empty-note">Der Plan für KW {PLAN_WEEK} ist noch nicht veröffentlicht. Du siehst ihn hier, sobald die Teamleitung ihn freigibt.</p>
      )}
    </div>
  );
}
