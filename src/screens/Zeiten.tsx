import { useState } from 'react';
import { CURRENT_WEEK, EMPLOYEES, FRIDAY_RECORDS, LEAD, SHIFTS, emp, fmtTime, shiftTime } from '../data';
import { PUNCH_LABEL, PunchType, fmtMinutes, useDemo, workStatus, workedMinutes } from '../store';
import { Avatar, Badge, Icon, PageHead, Sheet, toast } from '../components/ui';

const toMin = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};
const fmtHM = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

/** ArbZG checks for one completed day. Warnings only, never a block (C10). */
function checks(inT: string, outT: string, breakMin: number): { tone: 'bad' | 'warn'; text: string }[] {
  const gross = toMin(outT) - toMin(inT);
  const net = gross - breakMin;
  const out: { tone: 'bad' | 'warn'; text: string }[] = [];
  if (net > 9 * 60 && breakMin < 45) out.push({ tone: 'bad', text: 'Pause unter 45 Min. (§ 4 ArbZG)' });
  else if (net > 6 * 60 && breakMin < 30) out.push({ tone: 'bad', text: 'Pause unter 30 Min. (§ 4 ArbZG)' });
  if (net > 10 * 60) out.push({ tone: 'bad', text: 'über 10 Std. (§ 3 ArbZG)' });
  else if (net > 8 * 60) out.push({ tone: 'warn', text: 'über 8 Std., Ausgleich im Zeitraum nötig' });
  return out;
}

type Tab = 'heute' | 'freitag';

export default function Zeiten() {
  const demo = useDemo();
  const [tab, setTab] = useState<Tab>('freitag');
  const [sel, setSel] = useState<string[]>([]);
  const [entry, setEntry] = useState(false);

  const fridayIds = FRIDAY_RECORDS.map((r) => `fr:${r.emp}`);
  const openIds = fridayIds.filter((id) => !demo.approved[id]);

  return (
    <div className="page">
      <PageHead
        eyebrow="Betrieb"
        title="Zeiterfassung"
        sub="Arbeitszeiten prüfen, korrigieren und freigeben. Freigegebene Monate gehen per Export an die Lohnabrechnung."
        actions={
          <>
            <button className="btn" onClick={() => setEntry(true)}>
              <Icon name="users" size={15} /> Für Mitarbeiter erfassen
            </button>
            <button className="btn" onClick={() => toast('DATEV-Export ist nach dem Monatsabschluss November möglich (Demo)')}>
              <Icon name="download" size={15} /> DATEV-Export
            </button>
          </>
        }
      />

      <div className="tabs">
        <button className={tab === 'freitag' ? 'active' : ''} onClick={() => setTab('freitag')}>
          Freitag, 27.11. <span className="tab-count">{openIds.length}</span>
        </button>
        <button className={tab === 'heute' ? 'active' : ''} onClick={() => setTab('heute')}>
          Heute, 30.11.
        </button>
      </div>

      {tab === 'freitag' ? (
        <section className="box flush">
          <div className="box-toolbar">
            <span className="muted small">
              {openIds.length ? `${openIds.length} Tage warten auf Freigabe durch ${LEAD.name}` : 'Alle Zeiten freigegeben'}
            </span>
            <button
              className="btn btn-primary btn-sm"
              disabled={!sel.length}
              onClick={() => {
                demo.approve(sel);
                toast(`${sel.length} Arbeitstage freigegeben`);
                setSel([]);
              }}
            >
              <Icon name="check" size={14} /> Auswahl freigeben ({sel.length})
            </button>
          </div>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th className="chk">
                    <input
                      type="checkbox"
                      aria-label="Alle auswählen"
                      checked={sel.length > 0 && sel.length === openIds.length}
                      onChange={(e) => setSel(e.target.checked ? openIds : [])}
                    />
                  </th>
                  <th>Mitarbeiter</th>
                  <th>Plan</th>
                  <th className="num">Kommen</th>
                  <th className="num">Pause</th>
                  <th className="num">Gehen</th>
                  <th className="num">Ist</th>
                  <th>Erfasst über</th>
                  <th>Prüfung</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {FRIDAY_RECORDS.map((r) => {
                  const id = `fr:${r.emp}`;
                  const done = !!demo.approved[id];
                  const net = toMin(r.out) - toMin(r.in) - r.breakMin;
                  const c = checks(r.in, r.out, r.breakMin);
                  return (
                    <tr key={id} className={sel.includes(id) ? 'selected' : ''}>
                      <td className="chk">
                        <input
                          type="checkbox"
                          disabled={done}
                          aria-label={`${emp(r.emp).name} auswählen`}
                          checked={sel.includes(id)}
                          onChange={(e) => setSel(e.target.checked ? [...sel, id] : sel.filter((x) => x !== id))}
                        />
                      </td>
                      <td>
                        <span className="cell-person">
                          <Avatar name={emp(r.emp).name} size={24} />
                          {emp(r.emp).name}
                        </span>
                      </td>
                      <td>
                        <span className={`shift-chip shift-${r.shift}`}>{shiftTime(SHIFTS[r.shift])}</span>
                      </td>
                      <td className="num">{r.in}</td>
                      <td className="num">{r.breakMin} Min.</td>
                      <td className="num">{r.out}</td>
                      <td className="num">
                        <b>{fmtHM(net)}</b>
                      </td>
                      <td className="muted">
                        {r.via === 'Vorgesetzte' ? `Vorgesetzte (${LEAD.name})` : r.via}
                        {r.note && <small className="block">{r.note}</small>}
                      </td>
                      <td>
                        {c.length ? c.map((x) => <Badge key={x.text} tone={x.tone}>{x.text}</Badge>) : <span className="muted small">ohne Befund</span>}
                      </td>
                      <td>{done ? <Badge tone="ok">freigegeben</Badge> : <Badge tone="neutral">offen</Badge>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="box-note">
            Befunde nach Arbeitszeitgesetz sperren nicht. Eine Korrektur braucht eine Begründung und erscheint im Protokoll. Von Vorgesetzten erfasste Zeiten
            bestätigt die Person am Terminal oder mit Unterschrift auf dem Monatsnachweis.
          </p>
        </section>
      ) : (
        <section className="box flush">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Mitarbeiter</th>
                  <th>Plan</th>
                  <th>Buchungen</th>
                  <th className="num">Bisher</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {EMPLOYEES.filter((e) => {
                  const c = CURRENT_WEEK[e.id]?.[0];
                  return c && c !== 'abw';
                }).map((e) => {
                  const code = CURRENT_WEEK[e.id][0] as keyof typeof SHIFTS;
                  const p = demo.punches[e.id] ?? [];
                  const st = workStatus(p);
                  return (
                    <tr key={e.id}>
                      <td>
                        <span className="cell-person">
                          <Avatar name={e.name} size={24} />
                          {e.name}
                        </span>
                      </td>
                      <td>
                        <span className={`shift-chip shift-${code}`}>
                          {SHIFTS[code].label} {shiftTime(SHIFTS[code])}
                        </span>
                      </td>
                      <td className="muted small">
                        {p.length
                          ? p.map((x, i) => (
                              <span key={i} className="punch">
                                {fmtTime(x.at)} {PUNCH_LABEL[x.type]} · {x.by ? `durch ${x.by}` : x.via}
                              </span>
                            ))
                          : 'keine'}
                      </td>
                      <td className="num">{p.length ? fmtMinutes(workedMinutes(p, demo.now)) : '–'}</td>
                      <td>
                        {st === 'arbeitet' && <Badge tone="ok">anwesend</Badge>}
                        {st === 'pause' && <Badge tone="info">Pause</Badge>}
                        {st === 'gegangen' && <Badge tone="neutral">gegangen</Badge>}
                        {st === 'aus' && <span className="muted small">nicht da</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="box-note">Der laufende Tag wird nach Dienstende zur Freigabe vorgelegt. Fehlende Zeiten werden spätestens am siebten Tag angemahnt (§ 17 MiLoG).</p>
        </section>
      )}

      {entry && <EntrySheet onClose={() => setEntry(false)} />}
    </div>
  );
}

function EntrySheet({ onClose }: { onClose: () => void }) {
  const demo = useDemo();
  const [who, setWho] = useState('josef');
  const [type, setType] = useState<PunchType>('kommen');
  return (
    <Sheet title="Zeit für Mitarbeiter erfassen" onClose={onClose}>
      <label className="field">
        <span>Mitarbeiter</span>
        <select value={who} onChange={(e) => setWho(e.target.value)}>
          {EMPLOYEES.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Buchung</span>
        <select value={type} onChange={(e) => setType(e.target.value as PunchType)}>
          {(Object.keys(PUNCH_LABEL) as PunchType[]).map((t) => (
            <option key={t} value={t}>
              {PUNCH_LABEL[t]} um {fmtTime(demo.now)}
            </option>
          ))}
        </select>
      </label>
      <p className="muted small">Wird als „erfasst von {LEAD.name}“ gespeichert. Die Person bestätigt später am Terminal oder auf dem Monatsnachweis.</p>
      <button
        className="btn btn-primary btn-block"
        onClick={() => {
          demo.punch(who, type, 'Vorgesetzte', LEAD.name);
          toast(`${PUNCH_LABEL[type]} für ${emp(who).name} erfasst`);
          onClose();
        }}
      >
        Erfassen
      </button>
    </Sheet>
  );
}
