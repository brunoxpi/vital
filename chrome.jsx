// ── Shared chrome: status bar, tabbar, sheet, toast ────
const { useState: useSC, useEffect: useEC, useRef: useRC } = React;

function StatusBar() {
  const [time, setTime] = useSC(() => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
  });
  useEC(() => {
    const i = setInterval(() => {
      const d = new Date();
      setTime(`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`);
    }, 30000);
    return () => clearInterval(i);
  }, []);
  return (
    <div className="statusbar">
      <span>{time}</span>
      <div className="icons">
        <svg viewBox="0 0 18 12"><path d="M1 9h2v2H1zM5 7h2v4H5zM9 5h2v6H9zM13 3h2v8h-2z" fill="currentColor"/></svg>
        <svg viewBox="0 0 18 12"><path d="M1 4l8-3 8 3v3l-8 3-8-3z" fill="none" stroke="currentColor" strokeWidth="1.2"/></svg>
        <svg viewBox="0 0 24 12"><rect x="1" y="2" width="20" height="8" rx="2" fill="none" stroke="currentColor" strokeWidth="1.2"/><rect x="3" y="4" width="14" height="4" rx="1" fill="currentColor"/></svg>
      </div>
    </div>
  );
}

function Tabbar() {
  const { tab, setTab, openMaestro } = useApp();
  const tabs = [
    { id: "home",   label: "Hoje",   icon: <Ic.Home /> },
    { id: "saude",  label: "Saúde",  icon: <Ic.Pulse /> },
    { id: "comida", label: "Dieta",  icon: <Ic.Plate /> },
    { id: "treino", label: "Treino", icon: <Ic.Dumb /> },
    { id: "loja",   label: "Loja",   icon: <Ic.Bag /> },
  ];
  const left = tabs.slice(0, 2);
  const right = tabs.slice(2);
  return (
    <nav className="tabbar">
      {left.map(t => (
        <button key={t.id} className="tab-btn"
                aria-current={tab === t.id ? "page" : undefined}
                onClick={() => setTab(t.id)}>
          {t.icon}<span>{t.label}</span>
        </button>
      ))}
      <button className="tab-btn" onClick={() => openMaestro({ from: tab })} aria-label="Abrir Maestro">
        <div className="tab-orb">
          <Ic.Brain width="22" height="22" className="tab-orb-brain" />
          <span className="tab-orb-dot">3</span>
        </div>
        <span>Maestro</span>
      </button>
      {right.map(t => (
        <button key={t.id} className="tab-btn"
                aria-current={tab === t.id ? "page" : undefined}
                onClick={() => setTab(t.id)}>
          {t.icon}<span>{t.label}</span>
        </button>
      ))}
    </nav>
  );
}

function Sheet({ open, onClose, children, eyebrow, title, height }) {
  if (!open) return null;
  return (
    <>
      <div className="sheet-backdrop" onClick={onClose} />
      <div className="sheet" style={{ height: height || "auto" }}>
        <div className="sheet-handle" />
        {(eyebrow || title) && (
          <div className="sheet-head">
            {eyebrow && <div className="eyebrow" style={{ marginBottom: 4 }}>{eyebrow}</div>}
            {title && <div className="h2" style={{ paddingRight: 32 }}>{title}</div>}
          </div>
        )}
        {children}
      </div>
    </>
  );
}

function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  return <div className="toast"><span className="dot" />{toast}</div>;
}

window.StatusBar = StatusBar;
window.Tabbar = Tabbar;
window.Sheet = Sheet;
window.Toast = Toast;
