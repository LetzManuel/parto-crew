import { useState } from 'react';
import { COMPANY, PROBLEM_REASONS, TOURS, emp, fmtTime } from '../data';
import { useDemo } from '../store';
import { Badge, Icon, Logo, QR, printPage } from '../components/ui';

export default function Tourblatt() {
  const demo = useDemo();
  const [tourId, setTourId] = useState('T5');
  const tour = TOURS.find((t) => t.id === tourId)!;
  const driver = emp(tour.driver);
  const sheetCode = `PC-TB:2026-11-30:${tour.id}:v1`;
  const reported = tour.stops.filter((s) => demo.stops[s.id]?.via === 'Papier').length;

  return (
    <div className="page sheet-page">
      <div className="sheet-toolbar no-print">
        <div>
          <p className="eyebrow">Touren ohne Handy</p>
          <h1>Papier-Tourblatt</h1>
          <p className="muted">
            Für Fahrer ohne Gerät, für die Einarbeitung oder wenn die Technik ausfällt. Jede Zeile hat einen QR-Code; das ganze Blatt wird am
            Terminal oder von der Disposition gescannt.
          </p>
        </div>
        <div className="sheet-actions">
          <div className="seg">
            {TOURS.map((t) => (
              <button key={t.id} className={t.id === tourId ? 'active' : ''} onClick={() => setTourId(t.id)}>
                {t.name.split(' ·')[0]} · {emp(t.driver).first}
              </button>
            ))}
          </div>
          <button className="btn btn-primary" onClick={printPage}>
            <Icon name="print" size={16} /> Drucken
          </button>
          {reported > 0 ? (
            <Badge tone="ok">{reported} Stopps vom Papier zurückgemeldet</Badge>
          ) : (
            <a className="link small" href="#terminal">
              Zurückmelden am Terminal →
            </a>
          )}
        </div>
      </div>

      <article className="paper" aria-label="Druckansicht Tourblatt">
        <header className="paper-head">
          <div>
            <div className="paper-brand">
              <span className="company-mark">MN</span>
              <span>
                <b>{COMPANY.name}</b>
                <small>{COMPANY.site} · Disposition 040 000 000 (Demo)</small>
              </span>
            </div>
            <h2>
              Tourblatt {tour.name}
              <span>Montag, 30.11.2026</span>
            </h2>
            <dl className="paper-meta">
              <div>
                <dt>Fahrer</dt>
                <dd>{driver.name}</dd>
              </div>
              <div>
                <dt>Fahrzeug</dt>
                <dd>{tour.vehicle}</dd>
              </div>
              <div>
                <dt>Abfahrt</dt>
                <dd>{tour.depart} Uhr</dd>
              </div>
              <div>
                <dt>Stopps</dt>
                <dd>{tour.stops.length}</dd>
              </div>
            </dl>
          </div>
          <div className="paper-qr">
            <QR value={sheetCode} size={96} />
            <small>Blatt scannen zum Zurückmelden</small>
          </div>
        </header>

        <table className="paper-table">
          <thead>
            <tr>
              <th>Nr.</th>
              <th>Zeitfenster</th>
              <th>Kunde / Adresse</th>
              <th>Leistung · Hinweis</th>
              <th>Nachweis</th>
              <th className="c">Erledigt</th>
              <th className="c">Problem</th>
              <th>Ankunft</th>
              <th className="c">QR</th>
            </tr>
          </thead>
          <tbody>
            {tour.stops.map((s, i) => {
              const st = demo.stops[s.id];
              return (
                <tr key={s.id}>
                  <td className="nr">{i + 1}</td>
                  <td className="nowrap">{s.window}</td>
                  <td>
                    <b>{s.customer}</b>
                    <br />
                    {s.street}, {s.city}
                  </td>
                  <td>
                    {s.service}
                    {s.note && (
                      <>
                        <br />
                        <i>{s.note}</i>
                      </>
                    )}
                  </td>
                  <td>{s.proof}</td>
                  <td className="c">
                    <span className={`box ${st?.status === 'erledigt' ? 'ticked' : ''}`} />
                  </td>
                  <td className="c">
                    <span className="code-box">{st?.status === 'problem' ? PROBLEM_REASONS.find((p) => p.label === st.problem)?.code ?? '' : ''}</span>
                  </td>
                  <td className="time-line">{st?.at && st.via === 'Papier' ? fmtTime(st.at) : '__:__'}</td>
                  <td className="c">
                    <QR value={`PC-ST:${s.id}`} size={46} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <footer className="paper-foot">
          <div className="pf-codes">
            <b>Problemcodes</b>
            {PROBLEM_REASONS.map((p) => (
              <span key={p.code}>
                <b>{p.code}</b> {p.label}
              </span>
            ))}
          </div>
          <div className="pf-sign">
            <span>Unterschrift Fahrer</span>
            <i />
            <span>Rückmeldung: Blatt am Terminal scannen oder bei der Disposition abgeben.</span>
          </div>
        </footer>
        <div className="paper-legal">
          <span>Enthält Kundendaten: nach der Rückmeldung in den Aktenvernichter. Keine Ortung, Ankunftszeiten nur aus der Rückmeldung.</span>
          <span className="paper-by">
            Erstellt mit <Logo size={14} />
          </span>
        </div>
      </article>
    </div>
  );
}
