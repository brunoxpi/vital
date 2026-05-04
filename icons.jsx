// ── Icon set — minimal 1.6px stroke, lucide-style ─────────
const Ic = (() => {
  const make = (paths, props = {}) => (p = {}) => {
    const { width = 20, height = 20, ...rest } = p;
    return (
      <svg width={width} height={height} viewBox="0 0 24 24" fill="none"
           stroke="currentColor" strokeWidth={p.strokeWidth || 1.6}
           strokeLinecap="round" strokeLinejoin="round" {...rest} {...props}>
        {paths}
      </svg>
    );
  };
  return {
    Home:   make(<><path d="M3 12L12 4l9 8" /><path d="M5 10v10h14V10" /></>),
    Heart:  make(<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />),
    Pulse:  make(<><path d="M22 12h-4l-3 9-6-18-3 9H2" /></>),
    Plate:  make(<><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /></>),
    Dumb:   make(<><path d="M2 12h2M20 12h2M6 7v10M18 7v10M9 9v6M15 9v6M9 12h6" /></>),
    Bag:    make(<><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></>),
    Cart:   make(<><circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" /><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" /></>),
    Check:  make(<polyline points="20 6 9 17 4 12" />),
    X:      make(<><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>),
    Plus:   make(<><path d="M12 5v14" /><path d="M5 12h14" /></>),
    Mic:    make(<><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0" /><path d="M12 18v3" /></>),
    Send:   make(<><path d="M22 2L11 13" /><path d="M22 2l-7 20-4-9-9-4 20-7z" /></>),
    Sparkles: make(<><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" /><circle cx="12" cy="12" r="3" /></>),
    Brain:  (p = {}) => {
      const { width = 20, height = 20, fill = "currentColor", ...rest } = p;
      return (
        <svg width={width} height={height} viewBox="0 0 64 64" fill="none" {...rest}>
          {/* Left hemisphere — solid filled lobe */}
          <path fill={fill} d="M30 8c-2.6 0-5 1.2-6.6 3.1-1-.4-2-.6-3.1-.6-4.6 0-8.4 3.6-8.6 8.2-2.7 1.6-4.4 4.5-4.4 7.7 0 2.3.9 4.4 2.3 6-.6 1.3-.9 2.7-.9 4.2 0 3.6 2.1 6.7 5.1 8.2 0 4.4 3.5 8 7.9 8 .9 0 1.8-.1 2.6-.4 1.6 2.4 4.3 4 7.4 4l-.1-48.4z"/>
          {/* Right hemisphere — mirror */}
          <path fill={fill} d="M34 8c2.6 0 5 1.2 6.6 3.1 1-.4 2-.6 3.1-.6 4.6 0 8.4 3.6 8.6 8.2 2.7 1.6 4.4 4.5 4.4 7.7 0 2.3-.9 4.4-2.3 6 .6 1.3.9 2.7.9 4.2 0 3.6-2.1 6.7-5.1 8.2 0 4.4-3.5 8-7.9 8-.9 0-1.8-.1-2.6-.4-1.6 2.4-4.3 4-7.4 4l.1-48.4z"/>
          {/* Central fissure (cuts dark gap between hemispheres) */}
          <path stroke="rgba(0,0,0,0.92)" strokeWidth="2.2" strokeLinecap="round" d="M32 10v44"/>
          {/* Left fold lines (drawn dark on the white lobe) */}
          <g stroke="rgba(0,0,0,0.85)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M22 17c2.5 1 4 3 4.5 5.5"/>
            <path d="M16 24c2 1.2 4.5 1 6.5-.6"/>
            <path d="M14 33c2.5-.8 5-.4 7 1"/>
            <path d="M19 41c2-1.5 4.5-2 7-1"/>
            <path d="M25 47c1.5-1.5 3.5-2 5.5-1.2"/>
          </g>
          {/* Right fold lines */}
          <g stroke="rgba(0,0,0,0.85)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M42 17c-2.5 1-4 3-4.5 5.5"/>
            <path d="M48 24c-2 1.2-4.5 1-6.5-.6"/>
            <path d="M50 33c-2.5-.8-5-.4-7 1"/>
            <path d="M45 41c-2-1.5-4.5-2-7-1"/>
            <path d="M39 47c-1.5-1.5-3.5-2-5.5-1.2"/>
          </g>
        </svg>
      );
    },
    Calendar: make(<><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>),
    Camera: make(<><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z" /><circle cx="12" cy="13" r="4" /></>),
    Doc:    make(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /><path d="M9 13h6M9 17h4" /></>),
    Clock:  make(<><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15.5 14" /></>),
    Up:     make(<polyline points="18 15 12 9 6 15" />),
    Down:   make(<polyline points="6 9 12 15 18 9" />),
    ArrowR: make(<><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>),
    Refresh: make(<><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></>),
    Settings: make(<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3 1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8 1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>),
    Bell:   make(<><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a2 2 0 0 0 3.4 0" /></>),
    Search: make(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>),
    Trend:  make(<><polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" /></>),
    Lab:    make(<><path d="M9 2v6L4 18a3 3 0 0 0 2.6 4.5h10.8A3 3 0 0 0 20 18l-5-10V2" /><path d="M9 2h6" /></>),
    Pill:   make(<><rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-45 12 12)" /><path d="m12 4 8 8" /></>),
    Run:    make(<><circle cx="13" cy="4" r="2" /><path d="m5 22 5-9 4 4 3-7 4 5" /></>),
    Watch:  make(<><circle cx="12" cy="12" r="6" /><path d="m9 4 1-2h4l1 2M9 20l1 2h4l1-2" /></>),
    Eye:    make(<><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" /></>),
    Fire:   make(<path d="M12 2c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 1-5-3 1-3 5-3 7a7 7 0 0 0 14 0c0-7-7-8-7-12z" />),
    Drop:   make(<path d="M12 2 5 11a7 7 0 1 0 14 0z" />),
    Moon:   make(<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />),
    Video:  make(<><rect x="3" y="6" width="13" height="12" rx="2" /><path d="m22 8-6 4 6 4z" /></>),
    Zap:    make(<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />),
    Target: make(<><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>),
    User:   make(<><circle cx="12" cy="8" r="4" /><path d="M4 22a8 8 0 0 1 16 0" /></>),
    Wave:   make(<path d="M2 12s2-4 5-4 4 4 5 4 2-4 5-4 5 4 5 4" />),
    Filter: make(<polygon points="22 3 2 3 10 13 10 21 14 19 14 13 22 3" />),
    Shield: make(<path d="M12 2 4 6v6c0 5 3.5 9 8 10 4.5-1 8-5 8-10V6z" />),
    Award:    make(<><circle cx="12" cy="9" r="6" /><path d="m9 14-3 8 6-3 6 3-3-8" /></>),
    ThumbUp:  make(<><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.3a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z" /><path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" /></>),
    ThumbDown:make(<><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3H10z" /><path d="M17 2h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17" /></>),
  };
})();

window.Ic = Ic;
