import { useState } from 'react';
import { EMPLOYEES, MODE_LABEL, QUAL_LABEL, WorkMode } from '../data';
import { Badge, Icon, PageHead, toast } from '../components/ui';

// Clickable setup wizard. Everything stays local to this page; nothing is saved.

const STEPS = [
  { id: 'unternehmen', title: 'Unternehmen', hint: 'Name, Anschrift, Bundesland' },
  { id: 'standorte', title: 'Standorte und Bereiche', hint: 'Wo gearbeitet wird' },
  { id: 'schichten', title: 'Schichtmodelle', hint: 'Zeiten und Mindestbesetzung' },
  { id: 'mitarbeiter', title: 'Mitarbeiter', hint: 'Import und Arbeitsweise' },
  { id: 'rollen', title: 'Rollen und Rechte', hint: 'Wer was sieht' },
  { id: 'datenschutz', title: 'Datenschutz', hint: 'Betriebsrat, Ortung, Fristen' },
  { id: 'abschluss', title: 'Abschluss', hint: 'Prüfen und starten' },
] as const;

const BUNDESLAENDER = ['Baden-Württemberg', 'Bayern', 'Berlin', 'Brandenburg', 'Bremen', 'Hamburg', 'Hessen', 'Mecklenburg-Vorpommern', 'Niedersachsen', 'Nordrhein-Westfalen', 'Rheinland-Pfalz', 'Saarland', 'Sachsen', 'Sachsen-Anhalt', 'Schleswig-Holstein', 'Thüringen'];

interface Shift {
  name: string;
  area: string;
  from: string;
  to: string;
  pause: number;
  min: number;
  qual: string;
  days: string;
}

const PERMS = [
  'Eigene Zeiten und Dienste',
  'Dienstplan des Bereichs',
  'Arbeitszeiten des Teams',
  'Arbeitszeiten aller',
  'Abwesenheit mit Art',
  'Private Angaben',
  'Live-Position (heute)',
  'Einstellungen und Protokoll',
] as const;

type Perm = (typeof PERMS)[number];

const ROLE_TEMPLATES: Record<string, Perm[]> = {
  Mitarbeiter: ['Eigene Zeiten und Dienste'],
  Teamleitung: ['Eigene Zeiten und Dienste', 'Dienstplan des Bereichs', 'Arbeitszeiten des Teams'],
  Disponent: ['Eigene Zeiten und Dienste', 'Dienstplan des Bereichs', 'Live-Position (heute)'],
  Personal: ['Eigene Zeiten und Dienste', 'Dienstplan des Bereichs', 'Arbeitszeiten aller', 'Abwesenheit mit Art', 'Private Angaben'],
  Administrator: ['Eigene Zeiten und Dienste', 'Einstellungen und Protokoll'],
};

const DELETION = [
  { what: 'Arbeitszeitaufzeichnungen', def: '2 Jahre', max: '3 Jahre', basis: 'ArbZG, MiLoG' },
  { what: 'Liefernachweise (Foto, Unterschrift)', def: '1 Jahr', max: '6 Jahre', basis: 'HGB § 257, wenn Geschäftsunterlage' },
  { what: 'Positionen Stufe 1', def: '90 Tage', max: '1 Jahr', basis: 'nur bei Stufe 1' },
  { what: 'Private Angaben nach Austritt', def: '6 Monate', max: '3 Jahre', basis: 'Art. 5 DSGVO' },
  { what: 'Zugriffsprotokoll', def: '3 Jahre', max: '6 Jahre', basis: 'Nachweis' },
  { what: 'Wünsche mit freiwilligem Grund', def: 'bei Veröffentlichung', max: '–', basis: 'Datenminimierung' },
];

export default function Einrichtung() {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState<Record<number, boolean>>({});

  // Step 1
  const [company, setCompany] = useState({ name: 'Musterbräu Getränkegroßhandel GmbH', street: 'Brauereistraße 1', zip: '85999', city: 'Musterfing', land: 'Bayern' });
  // Step 2
  const [sites, setSites] = useState([{ name: 'Musterfing (Oberbayern)', areas: ['Lager', 'Touren', 'Verkauf Abholmarkt'] }]);
  const [newArea, setNewArea] = useState('');
  // Step 3
  const [shifts, setShifts] = useState<Shift[]>([
    { name: 'Früh', area: 'Lager', from: '06:00', to: '14:00', pause: 30, min: 3, qual: '2 × Staplerschein', days: 'Mo–Fr, Sa 2' },
    { name: 'Spät', area: 'Lager', from: '14:00', to: '22:00', pause: 30, min: 3, qual: '1 × Staplerschein', days: 'Mo–Fr' },
    { name: 'Tour', area: 'Touren', from: '07:00', to: '15:00', pause: 30, min: 4, qual: 'Führerschein CE', days: 'Mo–Fr, Sa 2' },
  ]);
  // Step 4
  const [imported, setImported] = useState(false);
  const [modes, setModes] = useState<Record<string, WorkMode>>(() => Object.fromEntries(EMPLOYEES.map((e) => [e.id, e.mode])));
  // Step 5
  const [roles, setRoles] = useState<Record<string, Perm[]>>(ROLE_TEMPLATES);
  const [role, setRole] = useState('Teamleitung');
  // Step 6
  const [worksCouncil, setWorksCouncil] = useState<'ja' | 'nein'>('ja');
  const [tracking, setTracking] = useState<0 | 1>(0);
  const [bvUploaded, setBvUploaded] = useState(false);

  const go = (i: number) => {
    setDone({ ...done, [step]: true });
    setStep(i);
    document.querySelector('.content')?.scrollTo(0, 0);
  };
  const cur = STEPS[step];
  const conflictRoles = Object.entries(roles).filter(([, p]) => (p.includes('Arbeitszeiten aller') || p.includes('Arbeitszeiten des Teams')) && p.includes('Live-Position (heute)'));
  const trackingBlocked = tracking === 1 && worksCouncil === 'ja' && !bvUploaded;

  return (
    <div className="page">
      <PageHead
        eyebrow="Verwaltung"
        title="Einrichtung"
        sub="Vom leeren Konto bis zum ersten Dienstplan, ohne Hilfe von Parto. Jeder Schritt lässt sich später unter Einstellungen ändern."
      />

      <div className="wizard">
        <ol className="wz-steps" aria-label="Schritte">
          {STEPS.map((s, i) => (
            <li key={s.id}>
              <button className={`${i === step ? 'active' : ''} ${done[i] ? 'done' : ''}`} onClick={() => go(i)} aria-current={i === step ? 'step' : undefined}>
                <span className="wz-n">{done[i] && i !== step ? <Icon name="check" size={13} stroke={3} /> : i + 1}</span>
                <span>
                  <b>{s.title}</b>
                  <small>{s.hint}</small>
                </span>
              </button>
            </li>
          ))}
        </ol>

        <section className="box wz-body">
          <div className="wz-head">
            <span className="muted small">
              Schritt {step + 1} von {STEPS.length}
            </span>
            <h2>{cur.title}</h2>
          </div>

          {cur.id === 'unternehmen' && (
            <>
              <div className="form-grid">
                <label className="field span-2">
                  <span>Name des Unternehmens</span>
                  <input value={company.name} onChange={(e) => setCompany({ ...company, name: e.target.value })} />
                </label>
                <label className="field span-2">
                  <span>Straße und Hausnummer</span>
                  <input value={company.street} onChange={(e) => setCompany({ ...company, street: e.target.value })} />
                </label>
                <label className="field">
                  <span>PLZ</span>
                  <input value={company.zip} onChange={(e) => setCompany({ ...company, zip: e.target.value })} />
                </label>
                <label className="field">
                  <span>Ort</span>
                  <input value={company.city} onChange={(e) => setCompany({ ...company, city: e.target.value })} />
                </label>
                <label className="field">
                  <span>Bundesland</span>
                  <select value={company.land} onChange={(e) => setCompany({ ...company, land: e.target.value })}>
                    {BUNDESLAENDER.map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Logo und Briefkopf</span>
                  <button className="btn" onClick={() => toast('Logo hochladen (Demo)')}>
                    Datei wählen
                  </button>
                </label>
              </div>
              <Explain>
                Das Bundesland bestimmt die gesetzlichen Feiertage im Dienstplan und bei den Zuschlägen. Für {company.land} sind das{' '}
                {company.land === 'Bayern' ? '13 Feiertage, darunter Heilige Drei Könige und Mariä Himmelfahrt (je nach Gemeinde)' : 'die dort geltenden Feiertage'}. Logo und
                Briefkopf erscheinen auf Aushängen, Tourblättern und den Datenschutz-Dokumenten.
              </Explain>
            </>
          )}

          {cur.id === 'standorte' && (
            <>
              {sites.map((s, si) => (
                <div key={si} className="sub-box">
                  <label className="field">
                    <span>Standort</span>
                    <input value={s.name} onChange={(e) => setSites(sites.map((x, j) => (j === si ? { ...x, name: e.target.value } : x)))} />
                  </label>
                  <span className="field-label">Bereiche</span>
                  <div className="chip-wrap">
                    {s.areas.map((a) => (
                      <span key={a} className="tag">
                        {a}
                        <button aria-label={`${a} entfernen`} onClick={() => setSites(sites.map((x, j) => (j === si ? { ...x, areas: x.areas.filter((y) => y !== a) } : x)))}>
                          <Icon name="x" size={12} />
                        </button>
                      </span>
                    ))}
                    <form
                      className="inline-add"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newArea.trim()) return;
                        setSites(sites.map((x, j) => (j === si ? { ...x, areas: [...x.areas, newArea.trim()] } : x)));
                        setNewArea('');
                      }}
                    >
                      <input id="new-area" value={newArea} onChange={(e) => setNewArea(e.target.value)} placeholder="Bereich hinzufügen" aria-label="Neuer Bereich" />
                      <button className="btn btn-sm">Hinzufügen</button>
                    </form>
                  </div>
                </div>
              ))}
              <button className="btn btn-sm wz-add" onClick={() => setSites([...sites, { name: 'Neuer Standort', areas: ['Lager'] }])}>
                Standort hinzufügen
              </button>
              <Explain>
                Ein Bereich ist eine Einheit mit eigenem Dienstplan, zum Beispiel Lager oder Touren. Dienstpläne, Rechte der Teamleitung und Auswertungen hängen am
                Bereich. Auswertungen gibt es nur je Bereich und Schicht, nie pro Person.
              </Explain>
            </>
          )}

          {cur.id === 'schichten' && (
            <>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Schicht</th>
                      <th>Bereich</th>
                      <th>Von</th>
                      <th>Bis</th>
                      <th>Pause</th>
                      <th className="num">Mindestbesetzung</th>
                      <th>Qualifikation</th>
                      <th>Tage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shifts.map((s, i) => {
                      const upd = (p: Partial<Shift>) => setShifts(shifts.map((x, j) => (j === i ? { ...x, ...p } : x)));
                      const span = (toMin(s.to) - toMin(s.from) + 1440) % 1440;
                      const hours = (span - s.pause) / 60;
                      const pauseShort = hours > 9 ? s.pause < 45 : hours > 6 ? s.pause < 30 : false;
                      return (
                        <tr key={i}>
                          <td>
                            <input className="cell-in" value={s.name} onChange={(e) => upd({ name: e.target.value })} aria-label="Schicht" />
                          </td>
                          <td className="muted">{s.area}</td>
                          <td>
                            <input className="cell-in time" type="time" value={s.from} onChange={(e) => upd({ from: e.target.value })} aria-label="Beginn" />
                          </td>
                          <td>
                            <input className="cell-in time" type="time" value={s.to} onChange={(e) => upd({ to: e.target.value })} aria-label="Ende" />
                          </td>
                          <td>
                            <select className="cell-in" value={s.pause} onChange={(e) => upd({ pause: Number(e.target.value) })} aria-label="Pause">
                              {[0, 15, 30, 45, 60].map((m) => (
                                <option key={m} value={m}>
                                  {m} Min.
                                </option>
                              ))}
                            </select>
                            {pauseShort && <Badge tone="bad">§ 4 ArbZG</Badge>}
                          </td>
                          <td className="num">
                            <input className="cell-in num-in" type="number" min={0} value={s.min} onChange={(e) => upd({ min: Number(e.target.value) })} aria-label="Mindestbesetzung" />
                          </td>
                          <td className="muted">{s.qual}</td>
                          <td className="muted">{s.days}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <button className="btn btn-sm wz-add" onClick={() => setShifts([...shifts, { name: 'Nacht', area: 'Lager', from: '22:00', to: '06:00', pause: 30, min: 1, qual: '–', days: 'nach Bedarf' }])}>
                Schicht hinzufügen
              </button>
              <Explain>
                Aus Schichten und Mindestbesetzung entsteht der Bedarf, aus dem Parto Plan den Dienstplan vorschlägt. Die Pausen werden gegen das Arbeitszeitgesetz
                geprüft. Schichtmodelle sind nach § 87 Abs. 1 Nr. 2 BetrVG mitbestimmt; jede Änderung steht im Einstellungs-Verlauf.
              </Explain>
            </>
          )}

          {cur.id === 'mitarbeiter' && (
            <>
              {!imported ? (
                <div className="import-choices">
                  <button className="import-card" onClick={() => setImported(true)}>
                    <Icon name="download" size={22} />
                    <b>Aus DATEV übernehmen</b>
                    <small>Stammdaten-Export aus Lohn und Gehalt oder LODAS</small>
                  </button>
                  <button className="import-card" onClick={() => setImported(true)}>
                    <Icon name="doc" size={22} />
                    <b>Excel- oder CSV-Datei</b>
                    <small>Spalten werden im nächsten Schritt zugeordnet</small>
                  </button>
                  <button className="import-card" onClick={() => toast('Einzeln anlegen (Demo)')}>
                    <Icon name="users" size={22} />
                    <b>Einzeln anlegen</b>
                    <small>Für kleine Teams</small>
                  </button>
                </div>
              ) : (
                <>
                  <div className="notice notice-info">
                    <Icon name="check" size={16} />
                    <span>
                      {EMPLOYEES.length} Mitarbeiter aus der Datei erkannt. Übernommen werden nur dienstliche Angaben. Steuer-ID, Sozialversicherungsnummer,
                      Bankverbindung und Gehalt werden verworfen.
                    </span>
                  </div>
                  <div className="table-wrap">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Bereich</th>
                          <th>Qualifikationen</th>
                          <th className="num">Soll / Woche</th>
                          <th>Arbeitsweise</th>
                        </tr>
                      </thead>
                      <tbody>
                        {EMPLOYEES.map((e) => (
                          <tr key={e.id}>
                            <td>{e.name}</td>
                            <td className="muted">{e.area === 'lager' ? 'Lager' : 'Touren'}</td>
                            <td className="muted">{e.quals.map((q) => QUAL_LABEL[q]).join(', ') || '–'}</td>
                            <td className="num">{e.weeklyHours.toLocaleString('de-DE')} Std.</td>
                            <td>
                              <select className="cell-in" value={modes[e.id]} onChange={(ev) => setModes({ ...modes, [e.id]: ev.target.value as WorkMode })} aria-label={`Arbeitsweise ${e.name}`}>
                                {(Object.keys(MODE_LABEL) as WorkMode[]).map((m) => (
                                  <option key={m} value={m}>
                                    {MODE_LABEL[m]}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="small muted">
                    {countModes(modes)}
                  </p>
                </>
              )}
              <Explain>
                Die Arbeitsweise legt fest, wie eine Person stempelt und informiert wird. Niemand muss ein Handy nutzen: Terminal mit Ausweiskarte, Papier oder
                Erfassung durch Vorgesetzte führen zum selben Ergebnis. Einladungen und Ausweiskarten verteilen Sie nach dem Abschluss.
              </Explain>
            </>
          )}

          {cur.id === 'rollen' && (
            <>
              <div className="role-layout">
                <div className="role-list">
                  {Object.keys(roles).map((r) => (
                    <button key={r} className={r === role ? 'active' : ''} onClick={() => setRole(r)}>
                      {r}
                      <small>{roles[r].length} Rechte</small>
                    </button>
                  ))}
                  <button className="role-new" onClick={() => toast('Vorlage kopieren und umbenennen (Demo)')}>
                    + Vorlage kopieren
                  </button>
                </div>
                <div className="perm-list">
                  {PERMS.map((p) => (
                    <label key={p} className="perm">
                      <input
                        type="checkbox"
                        checked={roles[role].includes(p)}
                        onChange={(e) => setRoles({ ...roles, [role]: e.target.checked ? [...roles[role], p] : roles[role].filter((x) => x !== p) })}
                      />
                      <span>{p}</span>
                    </label>
                  ))}
                </div>
              </div>
              {conflictRoles.length > 0 && (
                <div className="notice notice-bad">
                  <Icon name="alert" size={16} />
                  <span>
                    {conflictRoles.map(([r]) => r).join(', ')} würde Arbeitszeiten und Positionen zugleich sehen. Das ermöglicht eine Verhaltenskontrolle und ist mit
                    Betriebsrat kaum zustimmungsfähig. Bitte eines davon abwählen.
                  </span>
                </div>
              )}
              <Explain>
                Rechte werden auf dem Server durchgesetzt, nicht nur in der Oberfläche. Der Administrator verwaltet, sieht aber keine Zeiten und keine privaten Angaben.
                Administrator, Personal und Datenschutz melden sich mit zweitem Faktor an.
              </Explain>
            </>
          )}

          {cur.id === 'datenschutz' && (
            <>
              <div className="q-block">
                <span className="field-label">Gibt es einen Betriebsrat?</span>
                <div className="seg">
                  {(['ja', 'nein'] as const).map((v) => (
                    <button key={v} className={worksCouncil === v ? 'active' : ''} onClick={() => setWorksCouncil(v)}>
                      {v === 'ja' ? 'Ja' : 'Nein'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="q-block">
                <span className="field-label">Welche Ortung ist nötig?</span>
                <div className="radio-cards">
                  <label className={tracking === 0 ? 'on' : ''}>
                    <input type="radio" name="tracking" checked={tracking === 0} onChange={() => setTracking(0)} />
                    <b>Stufe 0 · keine Ortung</b>
                    <small>Nur die Uhrzeit von „Angekommen“ und „Erledigt“. Empfohlen.</small>
                  </label>
                  <label className={tracking === 1 ? 'on' : ''}>
                    <input type="radio" name="tracking" checked={tracking === 1} onChange={() => setTracking(1)} />
                    <b>Stufe 1 · bei Ereignissen</b>
                    <small>Position nur beim Tipp als Liefernachweis. Löschung nach 90 Tagen.</small>
                  </label>
                  <label className="off">
                    <input type="radio" name="tracking" disabled />
                    <b>Stufe 2 · während der Tour</b>
                    <small>Erst in einer späteren Ausbaustufe, mit Folgenabschätzung.</small>
                  </label>
                </div>
                {tracking === 1 && worksCouncil === 'ja' && (
                  <div className={`notice ${bvUploaded ? 'notice-info' : ''}`}>
                    <Icon name={bvUploaded ? 'check' : 'info'} size={16} />
                    <span>
                      {bvUploaded
                        ? 'Betriebsvereinbarung hinterlegt. Stufe 1 kann freigeschaltet werden.'
                        : 'Mit Betriebsrat braucht Stufe 1 eine Betriebsvereinbarung. Ohne sie bleibt die Ortung aus.'}
                    </span>
                    {!bvUploaded && (
                      <button className="btn btn-sm" onClick={() => setBvUploaded(true)}>
                        Unterschriebene BV hochladen
                      </button>
                    )}
                  </div>
                )}
              </div>
              <div className="q-block">
                <span className="field-label">Löschfristen</span>
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Daten</th>
                        <th>Frist</th>
                        <th>Obergrenze</th>
                        <th>Grundlage</th>
                      </tr>
                    </thead>
                    <tbody>
                      {DELETION.map((d) => (
                        <tr key={d.what}>
                          <td>{d.what}</td>
                          <td>
                            <b>{d.def}</b>
                          </td>
                          <td className="muted">{d.max}</td>
                          <td className="muted">{d.basis}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="q-block">
                <span className="field-label">Daraus entstehen, mit Ihrem Briefkopf</span>
                <ul className="doc-list">
                  {[
                    ['Datenschutzhinweise für Mitarbeiter', 'Art. 13 DSGVO'],
                    ['Eintrag für das Verarbeitungsverzeichnis', 'Art. 30 DSGVO'],
                    ['Technische und organisatorische Maßnahmen', 'Art. 32 DSGVO'],
                    ['Auftragsverarbeitungsvertrag mit Parto', 'Art. 28 DSGVO'],
                    ...(worksCouncil === 'ja' ? [['Muster-Betriebsvereinbarung', '§ 87 Abs. 1 Nr. 6 BetrVG']] : []),
                    ...(tracking === 1 ? [['Entwurf der Datenschutz-Folgenabschätzung', 'Art. 35 DSGVO']] : []),
                  ].map(([t, l]) => (
                    <li key={t}>
                      <Icon name="doc" size={16} />
                      <span>{t}</span>
                      <span className="muted small">{l}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Explain>
                Was ohne Rechtsgrundlage nicht erlaubt ist, lässt sich nicht einschalten. Fristen können verkürzt werden; verlängert nur bis zur Obergrenze und mit
                Begründung. Die Muster werden vor dem Start einmal von einer Kanzlei für Arbeits- und Datenschutzrecht geprüft.
              </Explain>
            </>
          )}

          {cur.id === 'abschluss' && (
            <>
              <dl className="kv summary">
                <dt>Unternehmen</dt>
                <dd>
                  {company.name}, {company.zip} {company.city} ({company.land})
                </dd>
                <dt>Standorte</dt>
                <dd>{sites.map((s) => `${s.name}: ${s.areas.join(', ')}`).join(' · ')}</dd>
                <dt>Schichtmodelle</dt>
                <dd>{shifts.map((s) => `${s.name} ${s.from}–${s.to}`).join(' · ')}</dd>
                <dt>Mitarbeiter</dt>
                <dd>{imported ? `${EMPLOYEES.length} übernommen · ${countModes(modes)}` : <Badge tone="warn">noch nicht importiert</Badge>}</dd>
                <dt>Rollen</dt>
                <dd>{conflictRoles.length ? <Badge tone="bad">Konflikt bei {conflictRoles.map(([r]) => r).join(', ')}</Badge> : `${Object.keys(roles).length} Rollen aus Vorlagen`}</dd>
                <dt>Datenschutz</dt>
                <dd>
                  Betriebsrat: {worksCouncil} · Ortung Stufe {trackingBlocked ? '0 (Stufe 1 wartet auf BV)' : tracking} · Standardfristen
                </dd>
              </dl>
              <div className="next-steps">
                <b>Danach</b>
                <ol>
                  <li>Datenschutzhinweise an alle Mitarbeiter verteilen (Aushang oder App)</li>
                  <li>Ausweiskarten am Terminal zuordnen und Einladungen verschicken</li>
                  <li>Ersten Dienstplan vorschlagen lassen und veröffentlichen</li>
                </ol>
              </div>
              <button
                className="btn btn-primary wz-finish"
                disabled={!imported || conflictRoles.length > 0}
                onClick={() => {
                  toast('Einrichtung abgeschlossen. Weiter zur Übersicht.');
                  window.location.hash = 'uebersicht';
                }}
              >
                <Icon name="check" size={15} /> Einrichtung abschließen
              </button>
              {(!imported || conflictRoles.length > 0) && <p className="small muted">Zum Abschließen fehlen noch: {[!imported && 'Mitarbeiter-Import', conflictRoles.length && 'Rollenkonflikt lösen'].filter(Boolean).join(', ')}.</p>}
            </>
          )}

          <div className="wz-foot">
            <button className="btn" disabled={step === 0} onClick={() => go(step - 1)}>
              Zurück
            </button>
            {step < STEPS.length - 1 && (
              <button className="btn btn-primary" onClick={() => go(step + 1)}>
                Weiter: {STEPS[step + 1].title}
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function Explain({ children }: { children: React.ReactNode }) {
  return (
    <aside className="explain">
      <Icon name="info" size={16} />
      <p>{children}</p>
    </aside>
  );
}

function toMin(t: string) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function countModes(modes: Record<string, WorkMode>) {
  const c: Record<WorkMode, number> = { app: 0, terminal: 0, papier: 0, vorgesetzt: 0 };
  Object.values(modes).forEach((m) => c[m]++);
  return `${c.terminal} Terminal, ${c.papier} Papier, ${c.vorgesetzt} über Vorgesetzte, ${c.app} App`;
}
