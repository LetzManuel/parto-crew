import type { Route } from '../App';
import { COMPANY } from '../data';
import { Icon } from '../components/ui';

const CARDS: { id: Route; icon: string; title: string; who: string; text: string }[] = [
  {
    id: 'heute',
    icon: 'phone',
    title: 'Mitarbeiter-App „Heute“',
    who: 'Fahrer, Lager, Monteure',
    text: 'Nur der eigene Tag: nächster Dienst, nächster Stopp, drei große Knöpfe. Stempeln, Tour abfahren, Problem melden, Urlaub beantragen.',
  },
  {
    id: 'terminal',
    icon: 'tablet',
    title: 'Terminal am Standort',
    who: 'Alle ohne eigenes Gerät',
    text: 'Android-Tablet am Eingang. Anmeldung mit Ausweiskarte, QR-Ausweis oder PIN, keine Biometrie. Vorgesetzte erfassen für ihre Kolonne.',
  },
  {
    id: 'dienstplan',
    icon: 'grid',
    title: 'Dienstplan',
    who: 'Teamleitung, Schichtplanung',
    text: 'Parto Crew schlägt den Plan vor, ein Mensch veröffentlicht. Warnungen zu Ruhezeit, Besetzung und Qualifikation mit Begründung.',
  },
  {
    id: 'tourblatt',
    icon: 'doc',
    title: 'Papier-Tourblatt',
    who: 'Fahrer ohne Handy, Ausfall der Technik',
    text: 'Druckfertiges Tourblatt mit QR-Code je Stopp. Abhaken auf Papier, Rückmeldung später am Terminal.',
  },
];

const STEPS: { route: Route; text: string }[] = [
  { route: 'dienstplan', text: 'Dienstplan öffnen, „Vorschlag erstellen“ klicken, die Ruhezeit-Warnung lösen und veröffentlichen.' },
  { route: 'terminal', text: 'Am Terminal den Ausweis von Aylin simulieren und einstempeln. Danach im Dienstplan eine Schicht von Aylin ändern und erneut anmelden.' },
  { route: 'heute', text: 'In der App als Jonas einstempeln und die ersten Stopps von Tour 3 abfahren.' },
  { route: 'tourblatt', text: 'Tourblatt von Mehmet drucken und am Terminal mit dem QR-Code zurückmelden.' },
];

const PRINCIPLES = [
  ['users', 'Alles geht auch ohne Handy', 'Terminal, geteiltes Gerät, Erfassung durch Vorgesetzte oder Papier. Der Ablauf bleibt gleich.'],
  ['shield', 'Datenschutz zuerst', 'Ortung ist aus. Keine Ranglisten, keine Leistung pro Person. Abwesenheit erscheint nur als „abwesend“.'],
  ['sparkle', 'Vorschlag statt Automatik', 'Die Software schlägt vor und warnt mit Gründen. Entscheiden und veröffentlichen tut ein Mensch.'],
  ['send', 'Nur Exporte', 'Keine Lohnabrechnung, keine Rechnung. Freigegebene Daten gehen an DATEV oder per Profil an vorhandene Software.'],
];

export default function Overview({ go }: { go: (r: Route) => void }) {
  return (
    <div className="page overview">
      <section className="hero">
        <div>
          <p className="eyebrow">Klickbarer Prototyp · Demo-Unternehmen {COMPANY.name}</p>
          <h1>Die Arbeit von Teams, die nicht am Schreibtisch sitzen.</h1>
          <p className="lead">
            Parto Crew plant, wer wann wo arbeitet, gibt jeder Person ihre Aufgaben für den Tag und hält fest, was erledigt wurde und wie lange
            gearbeitet wurde. Dieser Prototyp zeigt vier Bildschirme mit erfundenen Daten. Alles ist klickbar, nichts wird gespeichert.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={() => go('heute')}>
              <Icon name="play" size={16} /> Rundgang starten
            </button>
            <button className="btn" onClick={() => go('dienstplan')}>
              Zum Dienstplan
            </button>
          </div>
        </div>
        <div className="hero-art" aria-hidden>
          <div className="hero-phone">
            <div className="hp-bar" />
            <div className="hp-card">
              <span>Heute · Tour 3</span>
              <b>Bäckerei Sonnenkorn</b>
              <small>07:30–08:30 · Lindenweg 4</small>
            </div>
            <div className="hp-btns">
              <i className="go" />
              <i />
              <i />
            </div>
          </div>
          <div className="hero-sheet">
            <div className="hs-line w60" />
            <div className="hs-line w40" />
            {[0, 1, 2, 3].map((i) => (
              <div className="hs-row" key={i}>
                <span className="hs-box" />
                <span className="hs-line w70" />
                <span className="hs-qr" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cards">
        {CARDS.map((c) => (
          <button key={c.id} className="card card-link" onClick={() => go(c.id)}>
            <span className="card-icon">
              <Icon name={c.icon} size={22} />
            </span>
            <span className="card-who">{c.who}</span>
            <h2>{c.title}</h2>
            <p>{c.text}</p>
            <span className="card-go">Öffnen →</span>
          </button>
        ))}
      </section>

      <section className="two-col">
        <div className="panel">
          <h2>So probieren Sie es aus</h2>
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={i}>
                <span className="step-n">{i + 1}</span>
                <span>
                  {s.text}{' '}
                  <a href={`#${s.route}`} className="link">
                    Öffnen
                  </a>
                </span>
              </li>
            ))}
          </ol>
          <p className="muted small">Die Bildschirme teilen sich einen Demo-Zustand: was Sie am Terminal stempeln, sieht die Teamleitung, und umgekehrt.</p>
        </div>
        <div className="panel">
          <h2>Grundsätze im Prototyp</h2>
          <ul className="principles">
            {PRINCIPLES.map(([icon, t, d]) => (
              <li key={t}>
                <span className="p-icon">
                  <Icon name={icon} size={18} />
                </span>
                <span>
                  <b>{t}</b>
                  <br />
                  <span className="muted">{d}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
