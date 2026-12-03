import { useState } from 'react';
import { Area, EMPLOYEES, MODE_LABEL, QUAL_EXPIRY, QUAL_LABEL, ROLE, badgeNo, emp } from '../data';
import { Avatar, Badge, Icon, PageHead, toast } from '../components/ui';
import { useRole } from '../role';

type Filter = 'alle' | Area;

export default function Mitarbeiter() {
  const { role } = useRole();
  const [filter, setFilter] = useState<Filter>('alle');
  const [sel, setSel] = useState('josef');
  const list = EMPLOYEES.filter((e) => filter === 'alle' || e.area === filter);
  const e = emp(sel);

  return (
    <div className="page">
      <PageHead
        eyebrow="Stammdaten"
        title="Mitarbeiter"
        sub={`${EMPLOYEES.length} aktive Mitarbeiter · dienstliche Angaben`}
        actions={
          <>
            <button className="btn" onClick={() => toast('Import aus DATEV oder Excel (Demo)')}>
              <Icon name="download" size={15} /> Importieren
            </button>
            <button className="btn btn-primary" onClick={() => toast('Einladung per E-Mail-Code oder Ausweiskarte (Demo)')}>
              Mitarbeiter anlegen
            </button>
          </>
        }
      />

      <div className="split">
        <section className="box flush">
          <div className="box-toolbar">
            <div className="seg">
              {(
                [
                  ['alle', 'Alle'],
                  ['lager', 'Lager'],
                  ['touren', 'Touren'],
                ] as [Filter, string][]
              ).map(([id, l]) => (
                <button key={id} className={filter === id ? 'active' : ''} onClick={() => setFilter(id)}>
                  {l}
                </button>
              ))}
            </div>
            <span className="muted small">{list.length} Einträge</span>
          </div>
          <div className="table-wrap">
            <table className="table table-click">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Tätigkeit</th>
                  <th>Arbeitsweise</th>
                  <th>Qualifikationen</th>
                  <th className="num">Soll / Woche</th>
                  <th>Ausweis</th>
                </tr>
              </thead>
              <tbody>
                {list.map((x) => (
                  <tr key={x.id} className={sel === x.id ? 'selected' : ''} onClick={() => setSel(x.id)}>
                    <td>
                      <span className="cell-person">
                        <Avatar name={x.name} size={24} />
                        <b>{x.name}</b>
                      </span>
                    </td>
                    <td>{x.job}</td>
                    <td className="muted">{MODE_LABEL[x.mode]}</td>
                    <td>
                      {x.quals.length
                        ? x.quals.map((q) => {
                            const d = QUAL_EXPIRY[x.id]?.[q];
                            const soon = d === '12/2026' || d === '01/2027';
                            return (
                              <Badge key={q} tone={soon ? 'warn' : 'neutral'}>
                                {QUAL_LABEL[q]} {d && `bis ${d}`}
                              </Badge>
                            );
                          })
                        : <span className="muted">–</span>}
                    </td>
                    <td className="num">{x.weeklyHours.toLocaleString('de-DE')} Std.</td>
                    <td className="mono muted">{badgeNo(x.id)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="box detail">
          <div className="detail-head">
            <Avatar name={e.name} size={44} />
            <div>
              <h2>{e.name}</h2>
              <span className="muted small">
                {e.job} · {ROLE[e.id] ?? 'Rolle: Mitarbeiter'}
              </span>
            </div>
          </div>
          <dl className="kv">
            <dt>Bereich</dt>
            <dd>{e.area === 'lager' ? 'Lager' : 'Touren'}</dd>
            <dt>Sollarbeitszeit</dt>
            <dd>
              {e.weeklyHours.toLocaleString('de-DE')} Std. pro Woche{e.minijob && ' · Minijob'}
            </dd>
            <dt>Arbeitsweise</dt>
            <dd>{MODE_LABEL[e.mode]}</dd>
            <dt>Anmeldung Terminal</dt>
            <dd>
              Ausweiskarte <span className="mono">{badgeNo(e.id)}</span>, PIN gesetzt
            </dd>
            <dt>Dienstliche Nummer</dt>
            <dd className="muted">nicht hinterlegt</dd>
            <dt>Benachrichtigung</dt>
            <dd>{e.mode === 'app' ? 'App-Mitteilung' : e.mode === 'vorgesetzt' ? 'über Vorgesetzte und Aushang' : 'Hinweis am Terminal'}</dd>
          </dl>
          {role.privateData ? (
            <div className="private-box">
              <p className="private-head">
                <Icon name="shield" size={15} /> Private Angaben · Zugriff von {role.person} wurde protokolliert
              </p>
              <dl className="kv">
                <dt>Anschrift</dt>
                <dd>Musterweg {(e.name.length % 9) + 1}, 85999 Musterfing</dd>
                <dt>Notfallkontakt</dt>
                <dd>hinterlegt (Demo)</dd>
                <dt>Geburtsdatum</dt>
                <dd>01.0{(e.name.length % 9) + 1}.19{70 + (e.name.length % 25)}</dd>
              </dl>
            </div>
          ) : (
            <div className="locked">
              <Icon name="shield" size={16} />
              <span>
                <b>Private Angaben</b>
                <small>Adresse, Notfallkontakt, Geburtsdatum sieht nur die Rolle Personal und die Person selbst. Jeder Zugriff wird protokolliert.</small>
              </span>
            </div>
          )}
          <div className="detail-actions">
            <button className="btn btn-sm" onClick={() => toast('Neue Ausweiskarte am Lesegerät vorhalten (Demo)')}>
              Ausweiskarte zuordnen
            </button>
            <button className="btn btn-sm" onClick={() => toast('Geführter Austritt: Zugang sperren, Fristen starten (Demo)')}>
              Austritt starten
            </button>
          </div>
          <p className="box-note">Nicht gespeichert: Sozialversicherungs- und Steuernummer, Bankverbindung, Gehalt, Ausweiskopien. Diese bleiben in der Lohnabrechnung.</p>
        </aside>
      </div>
    </div>
  );
}
