// ── LOJA ─ Para você · Lista · Watcher ────────────
const { useState: useSL } = React;

const MAESTRO_MSG = {
  regular: { bdr: 'rgba(255,59,87,0.18)', clr: 'var(--plasma)', label: 'Maestro · protocolo', text: 'Vitamina D em 22 ng/mL. D3 + K2 adicionado ao protocolo — prioridade essa semana.' },
  badday:  { bdr: 'rgba(255,79,139,0.22)', clr: 'var(--pulse)',  label: 'Maestro · recuperação', text: 'Sono curto detectado. Magnésio glicinato + Ômega-3 em destaque agora.' },
  day1:    { bdr: 'rgba(167,139,250,0.22)', clr: 'var(--violet)', label: 'Maestro · início', text: 'Comece pelo essencial. Whey + Creatina é tudo que você precisa nas primeiras 4 semanas.' },
};

const CURATED = [
  { id: 1, name: "Whey isolado · 1.8kg",        price: "169", was: "219", badge: "maestro", reason: "Meta 32g prot no pré-treino", match: 97 },
  { id: 5, name: "Vitamina D3 + K2 · 60 cáps",  price: "48",  was: null,  badge: "maestro", reason: "Corrige exame · 22 → 40+ ng/mL", match: 94 },
  { id: 6, name: "Ômega-3 TG · 120 cáps",       price: "89",  was: "109", badge: "maestro", reason: "Triglicérides bordeline · anti-inflamatório", match: 91 },
  { id: 2, name: "Creatina mono · 300g",         price: "89",  was: null,  badge: "watcher", reason: "Protocolo de hipertrofia ativo", match: 88 },
  { id: 3, name: "Halteres ajustáveis · par",    price: "1.290", was: "1.490", badge: "watcher", reason: "Caiu R$ 200 essa semana ↓", match: null },
];

const BUNDLES = [
  { id: "trail",    name: "Trail Run · Base",   color: "var(--leaf)",   active: true,  items: ["Whey","Maltodex","Eletrólitos","Ômega-3"],    price: "R$ 287", desc: "Longas distâncias + recuperação" },
  { id: "muscle",   name: "Hipertrofia · Core", color: "var(--plasma)", active: false, items: ["Whey","Creatina","BCAA","ZMA"],                price: "R$ 347", desc: "Peito + Tríceps · semana 3/8" },
  { id: "recovery", name: "Recovery · Night",   color: "var(--violet)", active: false, items: ["Magnésio","D3+K2","Melatonina","Cúrcuma"],    price: "R$ 168", desc: "Sono · inflamação · reparação" },
];

const SHOP_GROUPS = [
  { label: "Proteínas",     dot: "var(--plasma)", sub: "R$ 97",  items: ["Frango peito 1.2kg", "Salmão 600g", "Ovos caipira 30 un", "Iogurte natural 1L"] },
  { label: "Carboidratos",  dot: "var(--golden)", sub: "R$ 33",  items: ["Arroz integral 1kg", "Batata-doce 1.5kg", "Tapioca 500g", "Banana 1 dúzia"] },
  { label: "Gorduras boas", dot: "var(--leaf)",   sub: "R$ 58",  items: ["Abacate 3 un", "Castanhas mix 300g", "Azeite extravirgem 500ml"] },
  { label: "Suplementos",   dot: "var(--violet)", sub: "R$ 306", items: ["Whey isolado 1.8kg", "Vitamina D3+K2 60 cáps", "Ômega-3 TG 120 cáps"], badge: "maestro" },
];

const WATCHER_ITEMS = [
  { id: 1, name: "Whey isolado · 1.8kg",  price: "169",   was: "219",   pct: "−23%",    trend: "down", note: "2º menor em 60d",    alert: true  },
  { id: 3, name: "Halteres ajustáveis",   price: "1.290", was: "1.490", pct: "−13%",    trend: "down", note: "Descendo há 2 sem",  alert: false },
  { id: 8, name: "Creatina · 1kg",        price: "189",   was: "189",   pct: "estável", trend: "flat", note: "Estável 30d",        alert: false },
  { id: 4, name: "Garmin Forerunner 265", price: "2.450", was: "2.650", pct: "−8%",     trend: "down", note: "Menor do ano",       alert: false },
];

const BADGE_S = {
  maestro: { label: "Maestro recomenda", bg: "rgba(255,59,87,0.12)",  bdr: "rgba(255,59,87,0.3)",  clr: "var(--plasma)" },
  watcher: { label: "Watcher",           bg: "rgba(242,201,76,0.12)", bdr: "rgba(242,201,76,0.3)", clr: "var(--golden)" },
};

function ScreenLoja() {
  const { tab, tweaks, openMaestro, showToast, setBoostOpen } = useApp();
  const [lojaView, setLojaView] = useSL("paravocê");
  const [watching, setWatching] = useSL({ 1: true, 3: true, 4: true });
  const [added, setAdded] = useSL({});

  if (tab !== "loja") return null;

  const mm = MAESTRO_MSG[tweaks.dataState] || MAESTRO_MSG.regular;

  const addToList = (id, name) => {
    setAdded(a => ({ ...a, [id]: true }));
    showToast(`${name} → lista`);
  };

  return (
    <section className="screen active" data-screen-label="05 Loja">
      <div className="screen-head">
        <div className="eyebrow">Pilar 04 · Arsenal</div>
        <h1 className="h1" style={{ marginTop: 8 }}>Loja<em>.</em></h1>
      </div>

      {/* Tab control */}
      <div style={{ display: "inline-flex", background: "var(--surface)", borderRadius: 12, padding: 4, marginBottom: 20, border: "1px solid var(--hairline)" }}>
        {[["paravocê","Para você"],["lista","Lista"],["watcher","Watcher"]].map(([k,l]) => (
          <button key={k} onClick={() => setLojaView(k)} style={{
            padding: "8px 16px", border: "none",
            background: lojaView === k ? "var(--surface-3)" : "transparent",
            color: lojaView === k ? "var(--ink)" : "var(--ink-soft)",
            fontFamily: "inherit", fontSize: 13, fontWeight: 500, borderRadius: 9, cursor: "pointer",
            letterSpacing: "-0.01em",
            boxShadow: lojaView === k ? "0 1px 2px rgba(0,0,0,0.3)" : "none",
          }}>{l}</button>
        ))}
      </div>

      {/* ─── Para você ─── */}
      {lojaView === "paravocê" && (
        <>
          {/* Boost CTA */}
          <div className="card feature mb-16" style={{ padding: 22, cursor: "pointer" }} onClick={() => setBoostOpen(true)}>
            <div className="eyebrow mb-12" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Ic.Shield width="13" height="13" /> Consulta médica · Boost
            </div>
            <div className="h1" style={{ fontSize: 26, lineHeight: 1.1, marginBottom: 10 }}>
              Protocolo<br/><em>personalizado.</em>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 18 }}>
              <span className="tag dim">GLP-1</span>
              <span className="tag dim">Performance</span>
              <span className="tag dim">Longevidade</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div className="mono" style={{ fontSize: 20, fontWeight: 700 }}>R$ 297</div>
                <div className="tiny mono" style={{ color: 'var(--muted)', marginTop: 2 }}>consulta única · médico especialista</div>
              </div>
              <span className="brief-pill primary">Agendar <Ic.ArrowR width="12" height="12" /></span>
            </div>
          </div>

          {/* Maestro hoje */}
          <button className="card glass mb-20" style={{ width: "100%", textAlign: "left", fontFamily: "inherit", color: "var(--ink)", padding: 16, display: "flex", gap: 12, alignItems: "center", cursor: "pointer", borderColor: mm.bdr }}
                  onClick={() => openMaestro({ from: "loja" })}>
            <span className="orb sm" />
            <div style={{ flex: 1 }}>
              <div className="tiny mono" style={{ color: mm.clr, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 3 }}>{mm.label}</div>
              <div style={{ fontSize: 13, letterSpacing: '-0.01em' }}>{mm.text}</div>
            </div>
            <Ic.ArrowR width="14" height="14" style={{ color: 'var(--muted)', flexShrink: 0 }} />
          </button>

          {/* Protocol bundles */}
          <div className="label mb-12">Protocolos · pacotes</div>
          <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4, marginBottom: 24, scrollbarWidth: 'none' }}>
            {BUNDLES.map(b => (
              <div key={b.id} className="card" style={{ padding: 16, minWidth: 175, flexShrink: 0, cursor: 'pointer', borderColor: b.active ? `${b.color}55` : 'var(--hairline)' }}
                   onClick={() => showToast(`Protocolo ${b.name}`)}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <div style={{ width: 7, height: 7, borderRadius: '50%', background: b.color, flexShrink: 0 }} />
                  {b.active && <span className="mono" style={{ fontSize: 9, letterSpacing: '0.1em', textTransform: 'uppercase', color: b.color }}>ativo</span>}
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '-0.01em', marginBottom: 3 }}>{b.name}</div>
                <div className="tiny mono" style={{ color: 'var(--ink-soft)', marginBottom: 10 }}>{b.desc}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, marginBottom: 10 }}>
                  {b.items.map(item => (
                    <span key={item} style={{ fontSize: 10, background: 'var(--surface-3)', borderRadius: 100, padding: '2px 7px', color: 'var(--ink-soft)' }}>{item}</span>
                  ))}
                </div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{b.price}</div>
              </div>
            ))}
          </div>

          {/* Curated products */}
          <div className="row-between mb-12">
            <div className="label">Pra você agora</div>
            <button className="tiny" style={{ color: 'var(--plasma)', background: 'none', border: 'none', fontFamily: 'inherit', cursor: 'pointer', fontWeight: 500 }}>tudo →</button>
          </div>

          {CURATED.map(p => {
            const bs = BADGE_S[p.badge];
            return (
              <div key={p.id} className="card mb-10" style={{ padding: 16 }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <div style={{ width: 44, height: 44, background: 'var(--surface-3)', borderRadius: 10, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Ic.Bag width="16" height="16" style={{ color: 'var(--muted)' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    {bs && (
                      <div style={{ display: 'inline-flex', alignItems: 'center', background: bs.bg, border: `1px solid ${bs.bdr}`, borderRadius: 100, padding: '2px 8px', fontSize: 9.5, fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: bs.clr, marginBottom: 5 }}>
                        {bs.label}
                      </div>
                    )}
                    <div style={{ fontSize: 13.5, fontWeight: 600, letterSpacing: '-0.01em', marginBottom: 2 }}>{p.name}</div>
                    {p.reason && <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginBottom: 6 }}>{p.reason}</div>}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 15, fontWeight: 700 }}>R$ {p.price}</span>
                      {p.was && <span style={{ fontSize: 11, color: 'var(--muted)', textDecoration: 'line-through' }}>R$ {p.was}</span>}
                      {p.match && <span className="mono" style={{ fontSize: 10, color: 'var(--leaf)', background: 'rgba(74,222,128,0.1)', borderRadius: 100, padding: '1px 7px', border: '1px solid rgba(74,222,128,0.2)' }}>{p.match}%</span>}
                    </div>
                  </div>
                  <button
                    onClick={() => !added[p.id] && addToList(p.id, p.name)}
                    style={{
                      padding: '6px 11px', borderRadius: 100, flexShrink: 0,
                      background: added[p.id] ? 'rgba(74,222,128,0.1)' : 'var(--surface-3)',
                      color: added[p.id] ? 'var(--leaf)' : 'var(--ink-soft)',
                      border: `1px solid ${added[p.id] ? 'rgba(74,222,128,0.3)' : 'var(--hairline)'}`,
                      fontFamily: 'JetBrains Mono, monospace', fontSize: 9.5, fontWeight: 600,
                      letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer',
                    }}>
                    {added[p.id] ? '✓' : '+'}
                  </button>
                </div>
              </div>
            );
          })}
        </>
      )}

      {/* ─── Lista ─── */}
      {lojaView === "lista" && (
        <>
          <div className="card glass mb-20" style={{ padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
            <div className="icon-circle plasma"><Ic.Cart width="18" height="18" /></div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14.5, fontWeight: 600, letterSpacing: '-0.015em' }}>Semana 11–17 · novembro</div>
              <div className="tiny mono">23 itens · R$ 287 alimentos · R$ 306 suplementos</div>
            </div>
          </div>

          {SHOP_GROUPS.map((g, gi) => (
            <div key={gi} className="mb-16">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: g.dot, flexShrink: 0 }} />
                <div className="label">{g.label}</div>
                <span className="mono" style={{ fontSize: 11, color: 'var(--muted)', marginLeft: 'auto' }}>{g.sub}</span>
              </div>
              <div className="card" style={{ padding: '4px 18px' }}>
                {g.items.map((item, ii) => (
                  <div key={ii} style={{ display: 'flex', alignItems: 'center', padding: '11px 0', borderBottom: ii < g.items.length - 1 ? '1px solid var(--hairline)' : 'none', gap: 10 }}>
                    <Ic.Check width="13" height="13" style={{ color: 'var(--leaf)', flexShrink: 0 }} />
                    <span style={{ fontSize: 13.5, flex: 1, letterSpacing: '-0.01em' }}>{item}</span>
                    {g.badge === 'maestro' && (
                      <span style={{ fontSize: 9.5, fontFamily: 'JetBrains Mono, monospace', color: 'var(--plasma)', background: 'rgba(255,59,87,0.1)', borderRadius: 100, padding: '2px 8px', border: '1px solid rgba(255,59,87,0.25)', flexShrink: 0 }}>M</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="card glass mb-12" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer' }}
               onClick={() => showToast("Abrindo iFood…")}>
            <div className="icon-circle plasma"><Ic.Cart width="18" height="18" /></div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: '-0.015em' }}>Pedir alimentos · iFood</div>
              <div className="tiny mono">23 itens · R$ 287 · entrega amanhã</div>
            </div>
            <span style={{ color: 'var(--plasma)', fontSize: 13, fontWeight: 500 }}>iFood →</span>
          </div>

          <button className="btn ghost" onClick={() => showToast("Suplementos: Ultrafarma em breve")}>
            <Ic.Pill width="16" height="16" /> Pedir suplementos · R$ 306
          </button>
        </>
      )}

      {/* ─── Watcher ─── */}
      {lojaView === "watcher" && (
        <>
          <div className="card feature mb-20" style={{ padding: 22, cursor: 'pointer' }}
               onClick={() => showToast("Abrindo melhor oferta…")}>
            <div className="eyebrow mb-12" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Ic.Bell width="13" height="13" /> Watcher · alerta
            </div>
            <div className="h2" style={{ marginBottom: 6 }}>
              Whey caiu <em style={{ background: 'var(--grad-plasma)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontStyle: 'normal' }}>−23%</em>
            </div>
            <div className="body mb-16">R$ 169 · segundo menor preço dos últimos 60 dias.</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <span className="brief-pill primary">Comprar agora <Ic.ArrowR width="12" height="12" /></span>
              <span className="brief-pill">Esperar +7d</span>
            </div>
          </div>

          <div className="row-between mb-12">
            <div className="label">Monitorando</div>
            <span className="mono" style={{ fontSize: 11, color: 'var(--muted)' }}>{Object.values(watching).filter(Boolean).length} produtos</span>
          </div>

          <div className="card mb-16" style={{ padding: '4px 18px' }}>
            {WATCHER_ITEMS.map((w, wi) => (
              <div key={w.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 0', borderBottom: wi < WATCHER_ITEMS.length - 1 ? '1px solid var(--hairline)' : 'none' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 500, letterSpacing: '-0.01em', marginBottom: 3 }}>{w.name}</div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 14, fontWeight: 700 }}>R$ {w.price}</span>
                    <span className="mono" style={{ fontSize: 11, color: w.trend === 'down' ? 'var(--leaf)' : 'var(--muted)' }}>{w.pct}</span>
                    <span className="tiny mono" style={{ color: 'var(--muted)' }}>{w.note}</span>
                  </div>
                </div>
                <button onClick={() => setWatching(wt => ({ ...wt, [w.id]: !wt[w.id] }))} style={{
                  padding: '5px 9px', borderRadius: 100, flexShrink: 0,
                  background: watching[w.id] ? 'rgba(242,201,76,0.12)' : 'var(--surface-2)',
                  color: watching[w.id] ? 'var(--golden)' : 'var(--muted)',
                  border: `1px solid ${watching[w.id] ? 'rgba(242,201,76,0.3)' : 'var(--hairline)'}`,
                  fontFamily: 'JetBrains Mono, monospace', fontSize: 9, fontWeight: 600,
                  letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer',
                }}>
                  {watching[w.id] ? 'watching' : '+ watch'}
                </button>
              </div>
            ))}
          </div>

          <button style={{ width: '100%', padding: 16, display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', border: '1px dashed var(--hairline)', borderRadius: 16, background: 'transparent', fontFamily: 'inherit', color: 'var(--ink-soft)' }}
                  onClick={() => showToast("Busca de produto em breve")}>
            <Ic.Plus width="16" height="16" />
            <span style={{ fontSize: 13, letterSpacing: '-0.01em' }}>Adicionar produto ao Watcher</span>
          </button>

          <div className="label mb-12" style={{ marginTop: 24 }}>Parceiros · em breve</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 24 }}>
            {[
              { name: "iFood",    status: "em negociação" },
              { name: "Drogaraia", status: "em breve" },
              { name: "Amazon",   status: "em breve" },
            ].map(p => (
              <div key={p.name} className="card" style={{ padding: 14, textAlign: 'center', opacity: 0.65 }}>
                <div className="mono" style={{ fontSize: 12, fontWeight: 500, color: 'var(--ink-soft)' }}>{p.name}</div>
                <div className="tiny mono" style={{ fontSize: 9.5, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)', marginTop: 4 }}>{p.status}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

window.ScreenLoja = ScreenLoja;
