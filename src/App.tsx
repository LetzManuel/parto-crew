import { useEffect, useState } from 'react';
import { COMPANY, fmtTime } from './data';
import { useDemo } from './store';
import { Icon, Logo, toast } from './components/ui';
import Overview from './screens/Overview';
import Heute from './screens/Heute';
import Terminal from './screens/Terminal';
import Dienstplan from './screens/Dienstplan';
import Tourblatt from './screens/Tourblatt';

export type Route = 'start' | 'heute' | 'terminal' | 'dienstplan' | 'tourblatt';

const NAV: { id: Route; label: string; icon: string; hint: string }[] = [
  { id: 'start', label: 'Übersicht', icon: 'home', hint: 'Worum es geht' },
  { id: 'heute', label: 'Mitarbeiter-App', icon: 'phone', hint: '„Heute“' },
  { id: 'terminal', label: 'Terminal', icon: 'tablet', hint: 'Ohne Handy' },
  { id: 'dienstplan', label: 'Dienstplan', icon: 'grid', hint: 'Teamleitung' },
  { id: 'tourblatt', label: 'Tourblatt', icon: 'doc', hint: 'Papier + QR' },
];

function readRoute(): Route {
  const h = window.location.hash.replace(/^#\/?/, '') as Route;
  return NAV.some((n) => n.id === h) ? h : 'start';
}

export default function App() {
  const [route, setRoute] = useState<Route>(readRoute);
  const { now, reset } = useDemo();

  useEffect(() => {
    const h = () => setRoute(readRoute());
    window.addEventListener('hashchange', h);
    return () => window.removeEventListener('hashchange', h);
  }, []);

  const go = (r: Route) => {
    window.location.hash = r;
    window.scrollTo(0, 0);
  };

  return (
    <div className={`app route-${route}`}>
      <header className="topbar no-print">
        <a className="topbar-brand" href="#start" aria-label="Parto Crew Übersicht">
          <Logo size={30} light />
        </a>
        <nav className="topnav" aria-label="Bildschirme">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} className={route === n.id ? 'active' : ''} aria-current={route === n.id ? 'page' : undefined}>
              <Icon name={n.icon} size={17} />
              <span>{n.label}</span>
            </a>
          ))}
        </nav>
        <div className="topbar-meta">
          <span className="demo-pill" title="Alle Daten sind erfunden">
            Demo · {COMPANY.short}
          </span>
          <span className="demo-clock" title="Simulierte Uhrzeit des Demo-Tages">
            <Icon name="clock" size={15} /> Mo 30.11. · {fmtTime(now)}
          </span>
          <button
            className="ghost-btn"
            onClick={() => {
              reset();
              toast('Demo zurückgesetzt');
            }}
            title="Alle Eingaben verwerfen"
          >
            <Icon name="undo" size={15} /> Zurücksetzen
          </button>
        </div>
      </header>
      <main className="main">
        {route === 'start' && <Overview go={go} />}
        {route === 'heute' && <Heute />}
        {route === 'terminal' && <Terminal />}
        {route === 'dienstplan' && <Dienstplan />}
        {route === 'tourblatt' && <Tourblatt />}
      </main>
      <footer className="footer no-print">
        Parto Crew · Klickbarer Prototyp mit Demodaten · Keine echten Personen oder Kunden · Ein Produkt der Parto GmbH
      </footer>
    </div>
  );
}
