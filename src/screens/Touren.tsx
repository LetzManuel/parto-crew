import { useState } from 'react';
import { TOURS, emp, fmtTime } from '../data';
import { useDemo } from '../store';
import { Badge, Icon, PageHead, printPage, toast } from '../components/ui';
import { TourSheet } from './TourSheet';

type Tab = 'stopps' | 'blatt';

const STATUS: Record<string, { tone: 'ok' | 'bad' | 'info' | 'neutral'; label: string }> = {
  offen: { tone: 'neutral', label: 'offen' },
  angekommen: { tone: 'info', label: 'angekommen' },
  erledigt: { tone: 'ok', label: 'erledigt' },
  problem: { tone: 'bad', label: 'Meldung' },
};

export default function Touren() {
  const demo = useDemo();
  const [tourId, setTourId] = useState('T5');
  const [tab, setTab] = useState<Tab>('stopps');
  const tour = TOURS.find((t) => t.id === tourId)!;
  const paper = emp(tour.driver).mode === 'papier';

  return (
    <div className="page">
      <PageHead
        eyebrow="Betrieb"
        title="Touren"
        sub="Montag, 30.11.2026 · Disposition vom Vorabend, freigegeben"
        actions={
          <>
            <button className="btn" onClick={() => toast('Import aus der Warenwirtschaft (CSV oder Schnittstelle), Demo')}>
              <Icon name="download" size={15} /> Aufträge importieren
            </button>
            <button className="btn" onClick={() => toast('Export erledigter Leistungen an die Rechnungssoftware, nach Tourabschluss (Demo)')}>
              <Icon name="send" size={15} /> Leistungen exportieren
            </button>
          </>
        }
      />

      <section className="box flush">
        <div className="table-wrap">
          <table className="table table-click">
            <thead>
              <tr>
                <th>Tour</th>
                <th>Fahrer</th>
                <th>Fahrzeug</th>
                <th>Abfahrt</th>
                <th>Erfassung</th>
                <th>Ortung</th>
                <th className="num">Fortschritt</th>
              </tr>
            </thead>
            <tbody>
              {TOURS.map((t) => {
                const d = t.stops.filter((s) => ['erledigt', 'problem'].includes(demo.stops[s.id]?.status ?? '')).length;
                return (
                  <tr key={t.id} className={t.id === tourId ? 'selected' : ''} onClick={() => setTourId(t.id)}>
                    <td>
                      <b>{t.name}</b>
                    </td>
                    <td>{emp(t.driver).name}</td>
                    <td className="muted">{t.vehicle}</td>
                    <td className="num">{t.depart}</td>
                    <td>{emp(t.driver).mode === 'papier' ? <Badge tone="neutral">Papier-Tourblatt</Badge> : <Badge tone="neutral">App</Badge>}</td>
                    <td className="muted">Stufe 0 (aus)</td>
                    <td className="num">
                      <span className="meter">
                        <i style={{ width: `${(d / t.stops.length) * 100}%` }} />
                      </span>
                      {d}/{t.stops.length}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="tabs tabs-gap">
        <button className={tab === 'stopps' ? 'active' : ''} onClick={() => setTab('stopps')}>
          Stopps {tour.name.split(' ·')[0]}
        </button>
        <button className={tab === 'blatt' ? 'active' : ''} onClick={() => setTab('blatt')}>
          Tourblatt (Druck)
        </button>
        {tab === 'blatt' && (
          <button className="btn btn-sm tabs-action" onClick={printPage}>
            <Icon name="print" size={14} /> Drucken
          </button>
        )}
      </div>

      {tab === 'stopps' ? (
        <section className="box flush">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th className="num">Nr.</th>
                  <th>Zeitfenster</th>
                  <th>Kunde</th>
                  <th>Adresse</th>
                  <th>Leistung</th>
                  <th>Nachweis</th>
                  <th>Status</th>
                  <th>Rückmeldung</th>
                </tr>
              </thead>
              <tbody>
                {tour.stops.map((s, i) => {
                  const st = demo.stops[s.id];
                  const info = STATUS[st?.status ?? 'offen'];
                  return (
                    <tr key={s.id}>
                      <td className="num">{i + 1}</td>
                      <td className="num">{s.window}</td>
                      <td>
                        <b>{s.customer}</b>
                        {s.note && <small className="block muted">{s.note}</small>}
                      </td>
                      <td className="muted">
                        {s.street}, {s.city}
                      </td>
                      <td>{s.service}</td>
                      <td className="muted">{s.proof}</td>
                      <td>
                        <Badge tone={info.tone}>{info.label}</Badge>
                      </td>
                      <td className="muted small">{st?.at ? `${fmtTime(st.at)} · ${st.via}${st.problem ? ` · ${st.problem}` : ''}` : '–'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="box-note">
            {paper
              ? `${emp(tour.driver).name} arbeitet mit dem Papier-Tourblatt. Die Rückmeldung kommt nach der Tour per QR-Code am Terminal.`
              : 'Zeiten stammen aus „Angekommen“ und „Erledigt“ in der App. Es werden keine Positionen gespeichert.'}
          </p>
        </section>
      ) : (
        <div className="sheet-stage">
          <TourSheet tourId={tour.id} />
        </div>
      )}
    </div>
  );
}
