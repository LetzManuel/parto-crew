import { useEffect, useState } from 'react';
import { COMPANY, LEAD, fmtTime } from './data';
import { useDemo } from './store';
import { Avatar, Icon, Logo, toast } from './components/ui';
import Dashboard from './screens/Dashboard';
import Dienstplan from './screens/Dienstplan';
import Zeiten from './screens/Zeiten';
import Touren from './screens/Touren';
import Mitarbeiter from './screens/Mitarbeiter';
import Terminal from './screens/Terminal';
import Heute from './screens/Heute';
import Einrichtung from './screens/Einrichtung';

export type Route = 'uebersicht' | 'dienstplan' | 'zeiten' | 'touren' | 'mitarbeiter' | 'terminal' | 'app' | 'einrichtung';

interface NavItem {
  id: Route;
  label: string;
  icon: string;
  tag?: string;
}

const NAV: { group: string; items: NavItem[] }[] = [
  {
    group: 'Betrieb',
    items: [
      { id: 'uebersicht', label: 'Übersicht', icon: 'home' },
      { id: 'dienstplan', label: 'Dienstplan', icon: 'grid' },
      { id: 'zeiten', label: 'Zeiterfassung', icon: 'clock' },
      { id: 'touren', label: 'Touren', icon: 'truck' },
    ],
  },
  { group: 'Stammdaten', items: [{ id: 'mitarbeiter', label: 'Mitarbeiter', icon: 'users' }] },
  {
    group: 'Geräte',
    items: [
      { id: 'terminal', label: 'Terminal', icon: 'tablet' },
      { id: 'app', label: 'Mitarbeiter-App', icon: 'phone', tag: 'Add-on' },
    ],
  },
  { group: 'Verwaltung', items: [{ id: 'einrichtung', label: 'Einrichtung', icon: 'sparkle' }] },
];

const ALL = NAV.flatMap((g) => g.items);

function readRoute(): Route {
  const h = window.location.hash.replace(/^#\/?/, '') as Route;
  return ALL.some((n) => n.id === h) ? h : 'uebersicht';
}

export default function App() {
  const [route, setRoute] = useState<Route>(readRoute);
  const { now, reset } = useDemo();

  useEffect(() => {
    const h = () => {
      setRoute(readRoute());
      document.querySelector('.content')?.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', h);
    return () => window.removeEventListener('hashchange', h);
  }, []);

  return (
    <div className={`shell route-${route}`}>
      <aside className="sidebar no-print">
        <div className="sb-brand">
          <Logo size={26} light />
        </div>
        <div className="sb-company">
          <span className="sb-company-name">{COMPANY.short}</span>
          <span className="sb-company-site">{COMPANY.site}</span>
        </div>
        <nav className="sb-nav" aria-label="Hauptnavigation">
          {NAV.map((g) => (
            <div key={g.group} className="sb-group">
              <span className="sb-group-label">{g.group}</span>
              {g.items.map((n) => (
                <a key={n.id} href={`#${n.id}`} className={route === n.id ? 'active' : ''} aria-current={route === n.id ? 'page' : undefined}>
                  <Icon name={n.icon} size={17} />
                  <span>{n.label}</span>
                  {n.tag && <span className="sb-tag">{n.tag}</span>}
                </a>
              ))}
            </div>
          ))}
          <div className="sb-group sb-group-tail">
            {['Datenschutz', 'Schnittstellen', 'Einstellungen'].map((l) => (
              <button key={l} className="sb-disabled" onClick={() => toast(`„${l}“ ist nicht Teil dieses Prototyps`)}>
                <Icon name={l === 'Datenschutz' ? 'shield' : l === 'Schnittstellen' ? 'plug' : 'gear'} size={17} />
                <span>{l}</span>
              </button>
            ))}
          </div>
        </nav>
        <div className="sb-foot">
          <span>Prototyp mit Demodaten</span>
          <button
            onClick={() => {
              reset();
              toast('Demo zurückgesetzt');
            }}
          >
            <Icon name="undo" size={14} /> Zurücksetzen
          </button>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar no-print">
          <label className="search">
            <Icon name="search" size={15} />
            <input placeholder="Mitarbeiter, Kunde oder Tour suchen" aria-label="Suche" onKeyDown={(e) => e.key === 'Enter' && toast('Suche ist im Prototyp nicht aktiv')} />
          </label>
          <span className="tb-date">
            <Icon name="calendar" size={15} /> Montag, 30.11.2026 · <b>{fmtTime(now)}</b>
          </span>
          <span className="tb-user">
            <Avatar name={LEAD.name} size={28} />
            <span>
              <b>{LEAD.name}</b>
              <small>Teamleitung</small>
            </span>
          </span>
        </header>
        <main className="content">
          {route === 'uebersicht' && <Dashboard />}
          {route === 'dienstplan' && <Dienstplan />}
          {route === 'zeiten' && <Zeiten />}
          {route === 'touren' && <Touren />}
          {route === 'mitarbeiter' && <Mitarbeiter />}
          {route === 'terminal' && <Terminal />}
          {route === 'app' && <Heute />}
          {route === 'einrichtung' && <Einrichtung />}
        </main>
      </div>
    </div>
  );
}
