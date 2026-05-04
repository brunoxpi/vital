// ── SAÚDE — corpo + exames + protocolo ─────────────────
const { useState: useSS } = React;

function ScreenSaude() {
  const { tab, vitals, exams, setBookingOpen, setBoostOpen, openMaestro, showToast, tweaks } = useApp();
  const [view, setView] = useSS("corpo");
  const [uploading, setUploading] = useSS(false);
  const [ocrLines, setOcrLines] = useSS([]);
  const [examsLoaded, setExamsLoaded] = useSS(true);
  const [deviceConnected, setDeviceConnected] = useSS(tweaks.dataState !== "day1");
  const [connecting, setConnecting] = useSS(false);
  const [pareceres, setPareceres] = useSS([
    { id: 1, medico: "Dra. Ana", data: "28 out", texto: "Triglicérides em 218 mg/dL — acima do ideal. Manter protocolo anti-inflamatório por 30 dias e repetir exame. Evitar carboidratos refinados à noite." },
  ]);
  const [medRecs, setMedRecs] = useSS(() => ({
    regular: [
      { id: 1, text: "Reduzir açúcar refinado e ultra-processados", origin: "Consulta Vital · Nov 2025", done: false },
      { id: 2, text: "Dormir antes das 23h por 30 dias", origin: "Maestro · ajuste", done: true },
    ],
    badday: [
      { id: 1, text: "Evitar cafeína após 14h", origin: "Maestro · sono", done: false },
      { id: 2, text: "Suplementar Magnésio antes de dormir", origin: "Consulta Vital · Nov 2025", done: false },
      { id: 3, text: "Exposição solar 15min entre 10h–11h", origin: "Maestro · vit. D", done: false },
    ],
    day1: [
      { id: 1, text: "Repor Vitamina D3 · 5.000 UI por 60 dias", origin: "Consulta Vital · Out 2025", done: false },
    ],
  }));

  if (tab !== "saude") return null;

  const isBad = tweaks.dataState === "badday";
  const isDay1 = tweaks.dataState === "day1";
  const state = tweaks.dataState || "regular";

  const currentRecs = medRecs[state] || medRecs.regular;
  const toggleRec = (id) => setMedRecs(prev => ({
    ...prev,
    [state]: prev[state].map(r => r.id === id ? { ...r, done: !r.done } : r),
  }));

  const warnExams = exams.filter(e => e.status === 'warn');
  const warnCount = warnExams.length;

  const startUpload = () => {
    setUploading(true);
    setOcrLines([]);
    exams.forEach((line, i) => {
      setTimeout(() => setOcrLines(arr => [...arr, line]), 350 + i * 220);
    });
    setTimeout(() => { setUploading(false); setExamsLoaded(true); showToast("Exames lidos · 2 sinais"); }, 350 + exams.length * 220 + 400);
  };

  const Spark = ({ pts, color = "var(--plasma)" }) => {
    const w = 64, h = 18;
    const max = Math.max(...pts), min = Math.min(...pts);
    const path = pts.map((y, i) => {
      const x = (i / (pts.length - 1)) * w;
      const ny = h - ((y - min) / (max - min || 1)) * h;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${ny.toFixed(1)}`;
    }).join(' ');
    return (
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} fill="none" style={{ display: 'block', marginTop: 8 }}>
        <path d={path} stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  };

  const Ring = ({ value }) => {
    const r = 26, c = 2 * Math.PI * r;
    const off = c - (value / 100) * c;
    const color = value >= 75 ? 'var(--leaf)' : value >= 50 ? 'var(--golden)' : 'var(--plasma)';
    return (
      <div className="ring">
        <svg viewBox="0 0 64 64">
          <circle className="ring-bg" cx="32" cy="32" r={r} />
          <circle className="ring-fg" cx="32" cy="32" r={r}
                  strokeDasharray={c} strokeDashoffset={off} style={{ stroke: color }} />
        </svg>
        <div className="ring-num">{value}</div>
      </div>
    );
  };

  const maestroData = {
    regular: {
      analysis: <>Triglicérides em <em style={{ color: 'var(--pulse)', fontStyle: 'normal', fontWeight: 600 }}>162 mg/dL</em> indicam excesso de carboidratos refinados. Vitamina D baixa reduz imunidade e absorção de cálcio.</>,
      dietImpact: "Ajustei sua dieta desta semana: reduzi farinha e açúcar, adicionei salmão 3× e folhas verde-escuras diariamente.",
      consultType: "nutrição",
      consultLabel: "Nutrição · resultados acelerados",
    },
    badday: {
      analysis: <>Sono curto (<em style={{ color: 'var(--pulse)', fontStyle: 'normal', fontWeight: 600 }}>5h08</em>) eleva cortisol, reduz HRV e prejudica recuperação muscular — ciclo que se agrava sem intervenção.</>,
      dietImpact: "Troquei pré-treino de hoje por alimentos anti-inflamatórios. Carboidratos simples reduzidos no almoço para não piorar inflamação.",
      consultType: "endocrinologia",
      consultLabel: "Endocrinologia · checkup hormonal",
    },
    day1: {
      analysis: <>Vitamina D em <em style={{ color: 'var(--pulse)', fontStyle: 'normal', fontWeight: 600 }}>22 ng/mL</em> é crítico — explica fadiga, oscilação de humor e baixa recuperação muscular que você relatou.</>,
      dietImpact: "Sua dieta inicial foi montada com foco em alimentos ricos em vit. D e anti-inflamatórios. Reavaliarei em 30 dias.",
      consultType: "endocrinologia",
      consultLabel: "Endocrinologia · urgente",
    },
  };
  const md = maestroData[state] || maestroData.regular;

  const supplements = {
    regular: [
      { name: "Vitamina D3", dose: "1.000 UI · manhã", reason: "Nível baixo detectado", color: 'var(--golden)', icon: <Ic.Zap width="16" height="16" /> },
      { name: "Ômega-3", dose: "2g · almoço", reason: "Anti-inflamatório · triglicérides", color: 'var(--violet)', icon: <Ic.Wave width="16" height="16" /> },
      { name: "Magnésio", dose: "400mg · noite", reason: "Melhora sono e HRV", color: 'var(--leaf)', icon: <Ic.Moon width="16" height="16" /> },
    ],
    badday: [
      { name: "Magnésio", dose: "400mg · noite", reason: "Prioridade: sono prejudicado", color: 'var(--leaf)', icon: <Ic.Moon width="16" height="16" /> },
      { name: "Ashwagandha", dose: "300mg · manhã", reason: "Reduz cortisol por sono ruim", color: 'var(--plasma)', icon: <Ic.Sparkles width="16" height="16" /> },
      { name: "Vitamina D3", dose: "1.000 UI · manhã", reason: "Nível baixo detectado", color: 'var(--golden)', icon: <Ic.Zap width="16" height="16" /> },
    ],
    day1: [
      { name: "Vitamina D3", dose: "5.000 UI · manhã", reason: "Urgente: 22 ng/mL crítico", color: 'var(--golden)', icon: <Ic.Zap width="16" height="16" /> },
      { name: "Ômega-3", dose: "2g · almoço", reason: "Anti-inflamatório · base do protocolo", color: 'var(--violet)', icon: <Ic.Wave width="16" height="16" /> },
      { name: "Zinco", dose: "30mg · janta", reason: "Suporta imunidade e testosterona", color: 'var(--plasma)', icon: <Ic.Target width="16" height="16" /> },
    ],
  };
  const supps = supplements[state] || supplements.regular;

  const vitalsSpark = {
    bpm:    { pts: [67, 65, 64, 63, 65, 62, 61], color: 'var(--pulse)', label: 'FC repouso', val: deviceConnected ? `${vitals.bpm}` : '—', unit: deviceConnected ? 'bpm' : '', delta: deviceConnected ? '▼ 3 em 30d' : 'dispositivo necessário', icon: <Ic.Heart width="14" height="14" />, needsDevice: true },
    sleep:  { pts: [6.8, 7.1, 7.4, 6.9, 7.2, 7.5, 7.3], color: 'var(--violet)', label: 'Sono', val: deviceConnected ? vitals.sleep : '—', unit: '', delta: deviceConnected ? (isBad ? '▼ 2h' : '▲ 18min') : 'inserir manualmente', warn: isBad && deviceConnected, icon: <Ic.Moon width="14" height="14" />, needsDevice: false },
    hrv:    { pts: [60, 63, 61, 65, 62, 64, 58], color: 'var(--plasma)', label: 'HRV', val: deviceConnected ? `${vitals.hrv}` : '—', unit: deviceConnected ? 'ms' : '', delta: deviceConnected ? 'estável' : 'dispositivo necessário', icon: <Ic.Wave width="14" height="14" />, needsDevice: true },
    weight: { pts: [82.1, 81.9, 81.6, 81.4, 81.2, 81.0, 80.8], color: 'var(--leaf)', label: 'Peso', val: deviceConnected ? `${vitals.weight}` : '—', unit: deviceConnected ? 'kg' : '', delta: deviceConnected ? '▼ 1.2kg em 30d' : 'inserir manualmente', icon: <Ic.Target width="14" height="14" />, needsDevice: false },
  };

  return (
    <section className="screen active" data-screen-label="02 Saúde">
      <div className="screen-head">
        <div className="eyebrow">Pilar 01 · Diagnóstico</div>
        <h1 className="h1" style={{ marginTop: 8 }}>Sua máquina<em>.</em></h1>
      </div>

      {/* Segmented control + device status */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div style={{ display: "inline-flex", background: "var(--surface)", borderRadius: 12, padding: 4, border: "1px solid var(--hairline)" }}>
          {[["corpo","Corpo"],["exames","Exames"],["protocolo","Protocolo"]].map(([k, l]) => (
            <button key={k} onClick={() => setView(k)} style={{
              padding: "8px 16px", border: "none", background: view === k ? "var(--surface-3)" : "transparent",
              color: view === k ? "var(--ink)" : "var(--ink-soft)",
              fontFamily: "inherit", fontSize: 13, fontWeight: 500, borderRadius: 9, cursor: "pointer",
              letterSpacing: "-0.01em",
              boxShadow: view === k ? "0 1px 2px rgba(0,0,0,0.3)" : "none",
            }}>{l}</button>
          ))}
        </div>
        <button onClick={() => setDeviceConnected(v => !v)}
                style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 10px', borderRadius: 20, border: '1px solid var(--hairline)', background: 'var(--surface)', cursor: 'pointer', fontFamily: 'inherit' }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: deviceConnected ? 'var(--leaf)' : 'var(--muted)', boxShadow: deviceConnected ? '0 0 6px var(--leaf)' : 'none' }} />
          <span className="tiny mono" style={{ color: deviceConnected ? 'var(--leaf)' : 'var(--muted)' }}>{deviceConnected ? 'conectado' : 'sem dispositivo'}</span>
        </button>
      </div>

      {/* ── CORPO ── */}
      {view === "corpo" && (
        <>
          {/* No device state */}
          {!deviceConnected && (
            <div className="card glass mb-16" style={{ padding: 20, borderColor: 'rgba(167,139,250,0.2)' }}>
              <div className="eyebrow mb-10" style={{ color: 'var(--violet)' }}>Sem dispositivo conectado</div>
              <p style={{ fontSize: 13.5, color: 'var(--ink-soft)', lineHeight: 1.5, marginBottom: 16 }}>
                Conecte um dispositivo para monitorar sono, HRV e FC automaticamente. Sem ele, insira os dados manualmente.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
                {[
                  { name: "Apple Health", sub: "iPhone · Watch", color: 'var(--pulse)' },
                  { name: "Google Fit", sub: "Android", color: 'var(--leaf)' },
                  { name: "Garmin", sub: "Garmin devices", color: 'var(--golden)' },
                  { name: "Fitbit", sub: "Fitbit · Pixel Watch", color: 'var(--violet)' },
                ].map(d => (
                  <button key={d.name}
                          disabled={connecting}
                          onClick={() => {
                            setConnecting(true);
                            setTimeout(() => { setConnecting(false); setDeviceConnected(true); showToast(`${d.name} conectado`); }, 1400);
                          }}
                          style={{
                            padding: '12px 10px', borderRadius: 10, border: `1px solid ${d.color}26`,
                            background: `${d.color}0D`, cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
                            opacity: connecting ? 0.5 : 1,
                          }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)', letterSpacing: '-0.01em' }}>{d.name}</div>
                    <div className="tiny mono" style={{ marginTop: 2, color: 'var(--muted)' }}>{d.sub}</div>
                  </button>
                ))}
              </div>
              {connecting && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className="typing"><span /><span /><span /></div>
                  <span className="tiny mono" style={{ color: 'var(--muted)' }}>Conectando…</span>
                </div>
              )}
              <button className="tiny" style={{ color: 'var(--ink-soft)', background: 'none', border: 'none', fontFamily: 'inherit', cursor: 'pointer', marginTop: 4 }}
                      onClick={() => { setDeviceConnected(true); showToast("Inserindo dados manualmente"); }}>
                Inserir dados manualmente →
              </button>
            </div>
          )}

          {/* Recovery hero */}
          <div className="card feature mb-16" style={{ padding: 22, opacity: deviceConnected ? 1 : 0.4, pointerEvents: deviceConnected ? 'auto' : 'none' }}>
            <div className="row-between mb-16">
              <div className="eyebrow">Recovery score</div>
              <span className={`tag ${isBad ? 'warm' : 'leaf'}`}>
                <span className="dot" />{isBad ? 'Treino leve recomendado' : 'Pronto pra performar'}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <Ring value={vitals.recovery} />
              <div style={{ flex: 1 }}>
                <div className="h2" style={{ fontSize: 32, lineHeight: 1 }}>
                  {vitals.recovery}<span style={{ color: 'var(--muted)', fontSize: 18, fontWeight: 500, marginLeft: 4 }}>/100</span>
                </div>
                <div className="body mt-12" style={{ fontSize: 13.5, lineHeight: 1.4 }}>
                  {isBad ? 'Sono curto. HRV abaixo. Carga reduzida automaticamente.' : 'Sono profundo bom. HRV estável. Treino pesado liberado.'}
                </div>
                <div className="tiny mono mt-12" style={{ color: 'var(--muted)' }}>
                  {isBad ? 'Recovery comprometido · sono curto detectado' : 'Top 20% · sua faixa etária'}
                </div>
              </div>
            </div>
          </div>

          {/* Maestro · análise */}
          <button className="card glass mb-16"
                  style={{ width: "100%", textAlign: "left", fontFamily: "inherit", color: "var(--ink)", padding: 18, cursor: "pointer", borderColor: "rgba(255,59,87,0.18)" }}
                  onClick={() => openMaestro({ from: "saude-corpo" })}>
            <div className="eyebrow mb-8" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--plasma)' }}>
              <span className="orb sm" /> Maestro · visão geral
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.5, color: 'var(--ink)', letterSpacing: '-0.01em', marginBottom: 10 }}>
              {md.analysis}
            </p>
            <div style={{ padding: "10px 12px", background: "rgba(74,222,128,0.07)", borderRadius: 8, borderLeft: "2px solid var(--leaf)", marginBottom: 12 }}>
              <div className="tiny mono" style={{ color: 'var(--leaf)', marginBottom: 3, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Impacto na sua dieta</div>
              <p style={{ fontSize: 13, color: 'var(--ink-soft)', lineHeight: 1.45 }}>{md.dietImpact}</p>
            </div>
            <span className="brief-pill">Ver análise completa <Ic.ArrowR width="12" height="12" /></span>
          </button>

          {/* Vitais */}
          <div className="label mb-12">Sinais vitais</div>
          <div className="stat-grid mb-20" style={{ gridTemplateColumns: "1fr 1fr" }}>
            {Object.values(vitalsSpark).map(v => (
              <div key={v.label} className="stat">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="label">{v.label}</div>
                  <span style={{ color: v.color }}>{v.icon}</span>
                </div>
                <div className="v" style={{ marginTop: 10, fontSize: v.unit ? 28 : 22 }}>
                  {v.val}{v.unit && <small>{v.unit}</small>}
                </div>
                <Spark pts={v.pts} color={v.color} />
                <div className={`delta ${v.warn ? 'warn' : ''}`} style={{ marginTop: 4 }}>{v.delta}</div>
              </div>
            ))}
          </div>

          {/* Suplementos */}
          <div className="row-between mb-12">
            <div className="label">Suplementos · Maestro recomenda</div>
            <button className="tiny" style={{ color: 'var(--plasma)', background: 'none', border: 'none', fontFamily: 'inherit', cursor: 'pointer', fontWeight: 500 }}
                    onClick={() => openMaestro({ from: "suplementos" })}>ajustar →</button>
          </div>
          <div className="card mb-20" style={{ padding: "4px 18px" }}>
            {supps.map((s, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 0", borderBottom: i < supps.length - 1 ? "1px solid var(--hairline)" : "none" }}>
                <div className="icon-circle" style={{ background: `${s.color}18`, color: s.color, width: 36, height: 36, minWidth: 36 }}>
                  {s.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: '-0.015em', color: 'var(--ink)' }}>{s.name}</div>
                  <div className="tiny mono" style={{ marginTop: 2 }}>{s.dose} · {s.reason}</div>
                </div>
                <button className="btn-mini" onClick={() => showToast(`${s.name} adicionado à lista`)}>+ lista</button>
              </div>
            ))}
          </div>

          {/* Boost CTA — premium consultation */}
          <button className="card feature"
                  style={{ width: "100%", textAlign: "left", fontFamily: "inherit", color: "var(--ink)", padding: 22, cursor: "pointer", borderColor: 'rgba(242,201,76,0.3)', background: 'linear-gradient(135deg, var(--surface-2) 0%, rgba(242,201,76,0.06) 100%)' }}
                  onClick={() => setBoostOpen(true)}>
            <div className="eyebrow mb-12" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--golden)' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--golden)', boxShadow: '0 0 8px var(--golden)' }} />
              Boost · produto Vital
            </div>
            <div className="h2" style={{ fontSize: 20, marginBottom: 8, lineHeight: 1.2 }}>
              Diagnóstico completo <em style={{ background: 'var(--grad-plasma)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontStyle: 'normal' }}>com especialista.</em>
            </div>
            <div className="body mb-16" style={{ color: 'var(--ink-soft)', fontSize: 13 }}>
              Consulta na plataforma Vital + análise dos seus exames + protocolo de suplementação + plano 90 dias. Médico confirmado em minutos.
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: 8 }}>
                <span className="brief-pill primary" style={{ background: 'var(--golden-soft)', color: 'var(--golden)', borderColor: 'rgba(242,201,76,0.3)' }}>
                  Agendar Boost <Ic.ArrowR width="12" height="12" />
                </span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="mono" style={{ fontSize: 18, fontWeight: 700, color: 'var(--golden)', letterSpacing: '-0.02em' }}>R$ 297</div>
                <div className="tiny mono" style={{ color: 'var(--muted)', marginTop: 2 }}>confirmação em minutos</div>
              </div>
            </div>
          </button>
        </>
      )}

      {/* ── EXAMES ── */}
      {view === "exames" && (
        <>
          {/* Upload */}
          {!examsLoaded && !uploading && (
            <button onClick={startUpload} style={{ width: "100%", fontFamily: "inherit", padding: "28px 22px", border: "1.5px dashed var(--line)", borderRadius: "var(--r-lg)", background: "var(--surface)", color: "var(--ink)", cursor: "pointer", textAlign: "center", marginBottom: 20 }}>
              <Ic.Camera width="28" height="28" style={{ color: 'var(--plasma)' }} />
              <h4 style={{ fontSize: 15, fontWeight: 600, margin: "10px 0 4px", letterSpacing: "-0.02em" }}>Adicionar exames</h4>
              <p className="tiny">PDF, foto ou print · OCR em segundos</p>
            </button>
          )}

          {uploading && (
            <div className="card mb-20" style={{ padding: 18 }}>
              <div className="row-between mb-12">
                <div className="eyebrow">Lendo exames</div>
                <div className="typing"><span /><span /><span /></div>
              </div>
              {ocrLines.map((l, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--hairline)", animation: "msg-in .35s ease" }}>
                  <span style={{ fontSize: 13 }}>{l.name}</span>
                  <span className="mono" style={{ fontSize: 13, color: l.status === 'warn' ? 'var(--pulse)' : 'var(--ink)' }}>
                    {l.val} <small style={{ color: 'var(--muted)' }}>{l.unit}</small>
                  </span>
                </div>
              ))}
            </div>
          )}

          {examsLoaded && (
            <>
              <div className="row-between mb-12">
                <div className="label">Histórico · exames</div>
                <button className="btn-mini" onClick={startUpload}>+ adicionar</button>
              </div>
              {warnCount > 0 && (
                <div style={{ marginBottom: 12, padding: "10px 14px", background: "rgba(255,59,87,0.07)", borderRadius: 10, borderLeft: "2px solid var(--plasma)" }}>
                  <span className="tiny mono" style={{ color: 'var(--plasma)' }}>{warnCount} {warnCount === 1 ? 'resultado fora' : 'resultados fora'} da referência · Maestro acompanha</span>
                </div>
              )}
              <div className="card mb-20" style={{ padding: "4px 18px" }}>
                {exams.map((e, i) => (
                  <div key={e.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 0", borderBottom: i < exams.length - 1 ? "1px solid var(--hairline)" : "none" }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 500, letterSpacing: "-0.015em", display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: e.status === 'warn' ? 'var(--pulse)' : 'var(--leaf)', boxShadow: `0 0 6px ${e.status === 'warn' ? 'var(--pulse)' : 'var(--leaf)'}` }} />
                        {e.name}
                      </div>
                      <div className="tiny mono" style={{ marginTop: 3 }}>
                        <span style={{ color: e.status === 'warn' ? 'var(--pulse)' : 'var(--ink-soft)' }}>{e.val} {e.unit}</span>
                        <span style={{ marginLeft: 6 }}>· ref {e.ref}</span>
                      </div>
                    </div>
                    <button className={`btn-mini ${e.status === 'warn' ? 'warm' : ''}`}
                            onClick={() => e.status === 'warn'
                              ? setBookingOpen({ eyebrow: "Consulta Vital", title: `${md.consultLabel}` })
                              : showToast("Resultado dentro do esperado")}>
                      {e.status === 'warn' ? 'tratar' : 'ver'}
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Exames recomendados */}
          <div className="row-between mb-12">
            <div className="label">Recomendados · pendentes</div>
            <span className="tiny mono">3</span>
          </div>
          {[
            { name: "Hemograma completo", sub: "Última: há 8 meses", color: 'var(--golden)' },
            { name: "Vitamina D · refazer", sub: "Maestro: monitorar reposição", color: 'var(--plasma)' },
            { name: "Perfil lipídico", sub: "Última: há 14 meses", color: 'var(--plasma)' },
          ].map((e, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 4px", borderBottom: i < 2 ? "1px solid var(--hairline)" : "none" }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500, letterSpacing: "-0.015em", display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: e.color }} />
                  {e.name}
                </div>
                <div className="tiny mono" style={{ marginTop: 2 }}>{e.sub}</div>
              </div>
              <button className="btn-mini" onClick={() => setBookingOpen({ eyebrow: "Exames", title: `Agendar ${e.name}` })}>agendar</button>
            </div>
          ))}

          {/* Pareceres médicos */}
          <div className="row-between mb-12" style={{ marginTop: 28 }}>
            <div className="label">Pareceres médicos</div>
            <button className="btn-mini" onClick={() => showToast("Chat com médico →")}>+ adicionar</button>
          </div>
          <div className="card mb-20" style={{ padding: "4px 18px" }}>
            {pareceres.map((p, i) => (
              <div key={p.id} style={{ padding: '14px 0', borderBottom: i < pareceres.length - 1 ? '1px solid var(--hairline)' : 'none' }}>
                <div className="tiny mono" style={{ color: 'var(--violet)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>{p.medico} · {p.data}</div>
                <div style={{ fontSize: 13.5, color: 'var(--ink)', lineHeight: 1.55, letterSpacing: '-0.01em' }}>{p.texto}</div>
              </div>
            ))}
            {pareceres.length === 0 && (
              <div style={{ padding: '20px 0', textAlign: 'center' }}>
                <div className="tiny mono" style={{ color: 'var(--muted)' }}>Nenhum parecer ainda</div>
              </div>
            )}
          </div>
        </>
      )}

      {/* ── PROTOCOLO ── */}
      {view === "protocolo" && (
        <>
          <div className="row-between mb-16">
            <div className="label">Recomendações médicas</div>
            <button className="btn-mini" onClick={() => openMaestro({ from: "protocolo-add" })}>+ adicionar</button>
          </div>

          {currentRecs.length === 0 ? (
            <button className="card glass"
                    style={{ width: "100%", textAlign: "center", fontFamily: "inherit", color: "var(--ink-soft)", padding: 32, cursor: "pointer", marginBottom: 20 }}
                    onClick={() => openMaestro({ from: "protocolo-add" })}>
              <Ic.Sparkles width="28" height="28" style={{ color: 'var(--plasma)', margin: '0 auto 12px' }} />
              <div style={{ fontSize: 14, fontWeight: 500, letterSpacing: '-0.015em', color: 'var(--ink)', marginBottom: 4 }}>Nenhuma recomendação ainda</div>
              <div className="tiny">Adicione orientações do seu médico ou deixe o Maestro sugerir</div>
            </button>
          ) : (
            <div className="card mb-20" style={{ padding: "4px 18px" }}>
              {currentRecs.map((r, i) => (
                <div key={r.id} style={{ display: "flex", alignItems: "flex-start", gap: 14, padding: "16px 0", borderBottom: i < currentRecs.length - 1 ? "1px solid var(--hairline)" : "none" }}>
                  <button onClick={() => toggleRec(r.id)}
                          style={{ width: 22, height: 22, minWidth: 22, borderRadius: 6, border: `1.5px solid ${r.done ? 'var(--leaf)' : 'var(--line)'}`, background: r.done ? 'var(--leaf)' : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
                    {r.done && <Ic.Check width="12" height="12" style={{ color: '#000' }} />}
                  </button>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 500, letterSpacing: '-0.015em', color: r.done ? 'var(--muted)' : 'var(--ink)', textDecoration: r.done ? 'line-through' : 'none' }}>
                      {r.text}
                    </div>
                    <div className="tiny mono" style={{ marginTop: 3, color: 'var(--muted)' }}>{r.origin}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Maestro protocolo insight */}
          <button className="card glass"
                  style={{ width: "100%", textAlign: "left", fontFamily: "inherit", color: "var(--ink)", padding: 18, cursor: "pointer", borderColor: "rgba(255,59,87,0.15)" }}
                  onClick={() => openMaestro({ from: "protocolo-maestro" })}>
            <div className="eyebrow mb-8" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--plasma)' }}>
              <span className="orb sm" /> Maestro · protocolo automático
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.5, color: 'var(--ink-soft)', marginBottom: 12 }}>
              Com base nos seus exames e objetivo, posso gerar um protocolo completo de 90 dias com alimentação, suplementação e exames de acompanhamento.
            </p>
            <span className="brief-pill primary">Gerar protocolo <Ic.ArrowR width="12" height="12" /></span>
          </button>
        </>
      )}
    </section>
  );
}

window.ScreenSaude = ScreenSaude;
