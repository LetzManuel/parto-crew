import { useEffect, useState } from 'react';
import { COMPANY, fmtTime } from './data';
import { ROLES, useRole } from './role';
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
  const { role, setRole } = useRole();
  const [menu, setMenu] = useState(false);
  const nav = NAV.map((g) => ({ ...g, items: g.items.filter((n) => role.routes.includes(n.id)) })).filter((g) => g.items.length);
  const allowed = role.routes.includes(route);
  const switchRole = (id: (typeof ROLES)[number]['id']) => {
    const next = ROLES.find((r) => r.id === id)!;
    setRole(id);
    setMenu(false);
    window.location.hash = next.start;
    toast(`Ansicht als ${next.label}: ${next.person}`);
  };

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
          {nav.map((g) => (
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
          {role.id !== 'mitarbeiter' && <div className="sb-group sb-group-tail">
            {['Datenschutz', 'Schnittstellen', 'Einstellungen'].map((l) => (
              <button key={l} className="sb-disabled" onClick={() => toast(`„${l}“ ist nicht Teil dieses Prototyps`)}>
                <Icon name={l === 'Datenschutz' ? 'shield' : l === 'Schnittstellen' ? 'plug' : 'gear'} size={17} />
                <span>{l}</span>
              </button>
            ))}
          </div>}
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
          <div className="role-switch">
            <button className="tb-user" onClick={() => setMenu(!menu)} aria-expanded={menu} aria-haspopup="menu" title="Rolle wechseln">
              <Avatar name={role.person} size={28} />
              <span>
                <b>{role.person}</b>
                <small>{role.label}</small>
              </span>
              <Icon name="chevron" size={14} />
            </button>
            {menu && (
              <>
                <div className="role-backdrop" onClick={() => setMenu(false)} />
                <div className="role-menu" role="menu">
                  <p className="role-menu-head">Demo: Ansicht als Rolle</p>
                  {ROLES.map((r) => (
                    <button key={r.id} role="menuitemradio" aria-checked={r.id === role.id} className={r.id === role.id ? 'active' : ''} onClick={() => switchRole(r.id)}>
                      <Avatar name={r.person} size={28} />
                      <span>
                        <b>{r.label}</b>
                        <small>
                          {r.person} · {r.job}
                        </small>
                      </span>
                      {r.id === role.id && <Icon name="check" size={15} />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </header>
        <div className="role-bar no-print">
          <span className="role-bar-label">
            <Icon name="users" size={14} /> Ansicht als <b>{role.label}</b>
          </span>
          <span className="role-bar-text">
            <span>Sieht: {role.sees}</span>
            <span className="muted">Sieht nicht: {role.hidden}</span>
          </span>
          <span className="role-bar-pick">
            {ROLES.map((r) => (
              <button key={r.id} className={r.id === role.id ? 'active' : ''} onClick={() => switchRole(r.id)}>
                {r.label}
              </button>
            ))}
          </span>
        </div>
        <main className="content">
          {!allowed && <NoAccess label={ALL.find((n) => n.id === route)?.label ?? route} />}
          {allowed && route === 'uebersicht' && <Dashboard />}
          {allowed && route === 'dienstplan' && <Dienstplan />}
          {allowed && route === 'zeiten' && <Zeiten />}
          {allowed && route === 'touren' && <Touren />}
          {allowed && route === 'mitarbeiter' && <Mitarbeiter />}
          {allowed && route === 'terminal' && <Terminal />}
          {allowed && route === 'app' && <Heute />}
          {allowed && route === 'einrichtung' && <Einrichtung />}
        </main>
      </div>
    </div>
  );
}

function NoAccess({ label }: { label: string }) {
  const { role } = useRole();
  return (
    <div className="page">
      <div className="no-access">
        <Icon name="shield" size={28} />
        <h1>Kein Zugriff auf „{label}“</h1>
        <p>
          Die Rolle <b>{role.label}</b> braucht diese Daten für ihre Arbeit nicht. Deshalb ist die Seite nicht freigegeben. Rechte vergibt der Administrator unter Einrichtung › Rollen.
        </p>
        <a className="btn" href={`#${role.start}`}>
          Zur Startseite der Rolle
        </a>
      </div>
    </div>
  );
}
