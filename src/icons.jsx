// ── Icon library ───────────────────────────────────────
const Ic = {};

Ic.Home = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></svg>;
Ic.Heart = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>;
Ic.Bag = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M3 11h18M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
Ic.Dumb = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M6 8v8M3 11v2M18 8v8M21 11v2M9 12h6"/></svg>;
Ic.Shop = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M3 7l1-4h16l1 4M3 7v13a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V7M3 7h18M9 11a3 3 0 0 0 6 0"/></svg>;
Ic.Clock = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>;
Ic.Cart = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>;
Ic.Doc = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M12 18v-6M9 15h6"/></svg>;
Ic.Video = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M23 7l-7 5 7 5V7zM14 5H3a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z"/></svg>;
Ic.Arrow = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" {...p}><path d="M5 12h14M13 5l7 7-7 7"/></svg>;
Ic.ArrowR = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M9 5l7 7-7 7"/></svg>;
Ic.Check = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" {...p}><polyline points="20 6 9 17 4 12"/></svg>;
Ic.Plus = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" {...p}><path d="M12 5v14M5 12h14"/></svg>;
Ic.X = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" {...p}><path d="M6 6l12 12M18 6L6 18"/></svg>;
Ic.Up = (p) => <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.3a2 2 0 0 0 2-1.7L22 11a2 2 0 0 0-2-2h-6zM7 22V11H4v11h3z"/></svg>;
Ic.Down = (p) => <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.7a2 2 0 0 0-2 1.7L1.3 14a2 2 0 0 0 2 2h6.7zM17 2v11h3V2h-3z"/></svg>;
Ic.Search = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" {...p}><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>;
Ic.Pause = (p) => <svg viewBox="0 0 24 24" fill="currentColor" {...p}><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>;
Ic.Play = (p) => <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M7 5v14l12-7z"/></svg>;
Ic.Bell = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/></svg>;
Ic.Eye = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>;
Ic.Tag = Ic.TagPrice = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M20.6 13.6l-8 8a2 2 0 0 1-2.8 0l-7-7V3h7l8 7a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.4" fill="currentColor"/></svg>;
Ic.Atom = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" {...p}><circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/></svg>;
Ic.Sun = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" {...p}><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>;
Ic.Whey = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" {...p}><path d="M6 2h12l-2 8h-8z"/><path d="M8 10v10a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V10"/></svg>;
Ic.House = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" {...p}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></svg>;
Ic.Shoe = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" {...p}><path d="M2 16h7l4-4 4 1 5 4v3H2z"/><path d="M9 12V8M13 12V6"/></svg>;
Ic.Spark = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1L7.7 16.3M16.3 7.7l2.8-2.8"/></svg>;
Ic.Mic = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3"/></svg>;
Ic.Send = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/></svg>;
Ic.Camera = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>;
Ic.Refresh = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15"/></svg>;
Ic.Setting = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>;
Ic.Calendar = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>;
Ic.Run = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M13 4l-2 4 4 2-3 6-3-3-4 7"/><circle cx="18" cy="4" r="2"/></svg>;
Ic.Wave = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M2 12s3-5 10-5 10 5 10 5-3 5-10 5S2 12 2 12z"/><path d="M2 18c2-1 5-2 10-2s8 1 10 2"/></svg>;
Ic.Compass = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><circle cx="12" cy="12" r="10"/><path d="M16 8l-2 6-6 2 2-6z"/></svg>;
Ic.Lotus = (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M12 2a4 4 0 0 1 4 4v3M8 9V6a4 4 0 0 1 4-4M3 22c2-3 5-4 9-4s7 1 9 4M9 14l3-2 3 2"/></svg>;
Ic.Brain = (p) => (
  <svg viewBox="0 0 24 22" fill="none" xmlns="http://www.w3.org/2000/svg" {...p}>
    <path fill="currentColor" d="M12 2C14.5 2 17 2.5 19 4C21 5 22.5 7 22.5 9C22.5 10.5 21.5 11.5 22 13C22.5 14.5 22.5 16.5 21 18C19.5 19.5 17.5 21 15 21.5C14 22 13 22.5 12 22.5C11 22.5 10 22 9 21.5C6.5 21 4.5 19.5 3 18C1.5 16.5 1.5 14.5 2 13C2.5 11.5 1.5 10.5 1.5 9C1.5 7 3 5 5 4C7 2.5 9.5 2 12 2Z"/>
    <path d="M12 2.5L12 22" stroke="rgba(0,0,0,0.30)" strokeWidth="1.2" strokeLinecap="round"/>
    <path d="M12 7C9.5 7.5 7.5 6.5 6 8.5" stroke="rgba(0,0,0,0.25)" strokeWidth="1.1" strokeLinecap="round"/>
    <path d="M12 12C9 12.5 7 11 5 13" stroke="rgba(0,0,0,0.25)" strokeWidth="1.1" strokeLinecap="round"/>
    <path d="M12 17C9.5 16.5 8 18.5 7 18" stroke="rgba(0,0,0,0.25)" strokeWidth="1.1" strokeLinecap="round"/>
    <path d="M12 7C14.5 7.5 16.5 6.5 18 8.5" stroke="rgba(0,0,0,0.25)" strokeWidth="1.1" strokeLinecap="round"/>
    <path d="M12 12C15 12.5 17 11 19 13" stroke="rgba(0,0,0,0.25)" strokeWidth="1.1" strokeLinecap="round"/>
    <path d="M12 17C14.5 16.5 16 18.5 17 18" stroke="rgba(0,0,0,0.25)" strokeWidth="1.1" strokeLinecap="round"/>
  </svg>
);

// status bar mock icons
Ic.Signal = (p) => <svg viewBox="0 0 18 12" fill="currentColor" {...p}><rect x="0" y="9" width="3" height="3" rx=".5"/><rect x="5" y="6" width="3" height="6" rx=".5"/><rect x="10" y="3" width="3" height="9" rx=".5"/><rect x="15" y="0" width="3" height="12" rx=".5"/></svg>;
Ic.Wifi = (p) => <svg viewBox="0 0 18 12" fill="currentColor" {...p}><path d="M9 2.5c2.5 0 4.7 1 6.4 2.5l.7-.8C14.1 2.5 11.7 1.4 9 1.4S3.9 2.5 1.9 4.2l.7.8C4.3 3.5 6.5 2.5 9 2.5zm0 2.7c1.6 0 3.1.6 4.2 1.6l.7-.8C12.6 4.8 10.9 4.1 9 4.1s-3.6.7-4.9 1.9l.7.8C5.9 5.8 7.4 5.2 9 5.2zM9 7.8c.8 0 1.5.3 2.1.8l.7-.8c-.8-.7-1.7-1.1-2.8-1.1s-2 .4-2.8 1.1l.7.8c.6-.5 1.3-.8 2.1-.8z"/></svg>;
Ic.Battery = (p) => <svg viewBox="0 0 18 12" fill="none" stroke="currentColor" strokeWidth="1" {...p}><rect x="1" y="2" width="13" height="8" rx="2"/><rect x="3" y="4" width="9" height="4" rx="1" fill="currentColor"/><path d="M15 5v2" strokeWidth="1.5" strokeLinecap="round"/></svg>;

// Sparkline mini chart
function Sparkline({ data, color = "currentColor", w = 60, h = 24 }) {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data), max = Math.max(...data);
  const span = max - min || 1;
  const step = w / (data.length - 1);
  const pts = data.map((v, i) => `${i * step},${h - ((v - min) / span) * (h - 4) - 2}`).join(" L ");
  return (
    <svg className="spark-line" width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ color }}>
      <path d={`M ${pts}`} />
    </svg>
  );
}

Object.assign(window, { Ic, Sparkline });
