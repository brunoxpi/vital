// ── HOME / Daily Hub ─ AI-first briefing + day timeline ─
const { useState: useSH, useEffect: useEH } = React;

function ScreenHome() {
  const { tab, profile, vitals, brief, meals, setTab, openMaestro, setCheckinOpen, setBookingOpen, setCartOpen, tweaks, showToast } = useApp();
  if (tab !== "home") return null;

  const [tlAlerts, setTlAlerts] = useSH({});
  const [tlSaved, setTlSaved] = useSH({});
  const toggleAlert = (id, e) => { e.stopPropagation(); setTlAlerts(p => ({ ...p, [id]: !p[id] })); showToast(!tlAlerts[id] ? "Alerta ativado" : "Alerta removido"); };
  const saveAgenda = (id, e) => { e.stopPropagation(); if (tlSaved[id]) return; setTlSaved(p => ({ ...p, [id]: true })); showToast("Salvo na agenda"); };

  const hour = new Date().getHours();
  const period = hour < 5 ? "Madrugada" : hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  const days = ["DOM","SEG","TER","QUA","QUI","SEX","SÁB"];
  const months = ["JAN","FEV","MAR","ABR","MAI","JUN","JUL","AGO","SET","OUT","NOV","DEZ"];
  const d = new Date();
  const dateLabel = `${days[d.getDay()]} · ${String(d.getDate()).padStart(2,"0")} ${months[d.getMonth()]}`;

  const isDay1 = tweaks.dataState === "day1";
  const isBad = tweaks.dataState === "badday";

  const consultMap = {
    regular: {
      specialist: "Nutrólogo",
      reason: "Acelera seu objetivo de −8kg com protocolo personalizado",
      price: "R$ 89",
      slot: "amanhã · 14h disponível",
      eyebrow: "Maestro recomenda · consulta",
    },
    badday: {
      specialist: "Clínico geral",
      reason: "Sono curto recorrente pode indicar desequilíbrio hormonal",
      price: "R$ 79",
      slot: "hoje · 19h disponível",
      eyebrow: "Maestro detectou · sinal de alerta",
    },
    day1: {
      specialist: "Endocrinologista",
      reason: "Vitamina D 22 ng/mL está abaixo do ideal — acompanhamento necessário",
      price: "R$ 110",
      slot: "esta semana · 3 horários",
      eyebrow: "Maestro recomenda · exames recentes",
    },
  };
  const consult = consultMap[tweaks.dataState] || consultMap.regular;

  const handleAction = (go) => {
    if (go === "maestro") openMaestro({ from: "brief" });
    else if (go?.startsWith("tab:")) setTab(go.slice(4));
  };

  // sparkline helper
  const Spark = ({ pts, color = "var(--plasma)" }) => {
    const w = 80, h = 24;
    const max = Math.max(...pts), min = Math.min(...pts);
    const path = pts.map((y, i) => {
      const x = (i / (pts.length - 1)) * w;
      const ny = h - ((y - min) / (max - min || 1)) * h;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${ny.toFixed(1)}`;
    }).join(' ');
    return (
      <svg className="spark" viewBox={`0 0 ${w} ${h}`} width={w} height={h} fill="none">
        <path d={path} stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  };

  return (
    <section className="screen active" data-screen-label="01 Hoje">
      <div className="greeting">
        <div className="meta">
          <span className="eyebrow">{dateLabel}</span>
          <button className="avatar" onClick={() => setTab("perfil")}>{profile.initial}</button>
        </div>
        <h1 className="h1">{period},<br /><em>{profile.name.toLowerCase()}.</em></h1>
      </div>

      {/* AI BRIEFING — the heart of AI-first */}
      {tweaks.showBriefing && (
        <div className="brief mb-24">
          <div className="brief-head">
            <span className="orb" />
            <div>
              <div className="eyebrow" style={{ color: 'var(--plasma)' }}>Maestro · briefing</div>
              <div className="tiny mono">{dateLabel} · 06:42</div>
            </div>
          </div>
          <p className="brief-text" dangerouslySetInnerHTML={{ __html: brief.headline }} />
          <div className="brief-actions">
            {brief.actions.map((a, i) => (
              <button key={i} className={`brief-pill ${a.primary ? "primary" : ""}`} onClick={() => handleAction(a.go)}>
                {a.label}
                {a.primary && <Ic.ArrowR width="12" height="12" />}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Vitals strip — 3 critical numbers */}
      <div className="stat-grid mb-24">
        <button className="stat" onClick={() => setTab("saude")}>
          <div className="label">Recovery</div>
          <div className="v">{vitals.recovery}<small>%</small></div>
          <div className="delta">▲ 8 vs 7d</div>
        </button>
        <button className="stat" onClick={() => setTab("saude")}>
          <div className="label">Sono</div>
          <div className="v" style={{ fontSize: 22 }}>{vitals.sleep}</div>
          <div className={`delta ${isBad ? "warn" : ""}`}>{isBad ? "▼ 2h" : "▲ 18min"}</div>
        </button>
        <button className="stat" onClick={() => setTab("saude")}>
          <div className="label">HRV</div>
          <div className="v">{vitals.hrv}<small>ms</small></div>
          <div className="delta">estável</div>
        </button>
      </div>

      {/* TODAY TIMELINE */}
      <div className="row-between mb-12">
        <div className="label">Hoje · agenda</div>
        <button className="tiny" style={{ color: 'var(--plasma)', background: 'none', border: 'none', fontFamily: 'inherit', cursor: 'pointer', fontWeight: 500 }}
                onClick={() => openMaestro({ from: "agenda", prompt: "Reorganiza meu dia" })}>
          reorganizar →
        </button>
      </div>

      <div className="timeline mb-24">
        <div className="tl-item done">
          <div className="tl-time">07:00</div>
          <div className="tl-card">
            <div className="pretitle">Café da manhã</div>
            <h4>Tapioca com ovos e abacate</h4>
            <div className="meta mono">420 kcal · 22g prot</div>
            <div className="tl-actions">
              <button className={`tl-action${tlAlerts[1] ? ' on' : ''}`} onClick={(e) => toggleAlert(1, e)}><Ic.Bell width="10" height="10" />{tlAlerts[1] ? 'alerta ativo' : 'ativar alerta'}</button>
              <button className={`tl-action${tlSaved[1] ? ' saved' : ''}`} onClick={(e) => saveAgenda(1, e)}><Ic.Calendar width="10" height="10" />{tlSaved[1] ? 'na agenda' : 'salvar agenda'}</button>
            </div>
          </div>
        </div>
        <div className="tl-item now" onClick={() => setTab("comida")}>
          <div className="tl-time">12:30</div>
          <div className="tl-card">
            <div className="pretitle">Almoço · em 2h</div>
            <h4>Frango grelhado, arroz integral, brócolis</h4>
            <div className="meta mono">520 kcal · 42g prot · alta proteína</div>
            <div className="tl-actions">
              <button className={`tl-action${tlAlerts[2] ? ' on' : ''}`} onClick={(e) => toggleAlert(2, e)}><Ic.Bell width="10" height="10" />{tlAlerts[2] ? 'alerta ativo' : 'ativar alerta'}</button>
              <button className={`tl-action${tlSaved[2] ? ' saved' : ''}`} onClick={(e) => saveAgenda(2, e)}><Ic.Calendar width="10" height="10" />{tlSaved[2] ? 'na agenda' : 'salvar agenda'}</button>
            </div>
          </div>
        </div>
        <div className="tl-item" onClick={() => setTab("treino")}>
          <div className="tl-time">18:00</div>
          <div className="tl-card">
            <div className="pretitle">{isBad ? "Treino · ajustado" : "Treino · peito + tríceps"}</div>
            <h4>{isBad ? "Core leve · 30min" : "5 exercícios · 50min"}</h4>
            <div className="meta mono">{isBad ? "Recovery · automático" : "Hipertrofia · sem 3 de 8"}</div>
            <div className="tl-actions">
              <button className={`tl-action${tlAlerts[3] ? ' on' : ''}`} onClick={(e) => toggleAlert(3, e)}><Ic.Bell width="10" height="10" />{tlAlerts[3] ? 'alerta ativo' : 'ativar alerta'}</button>
              <button className={`tl-action${tlSaved[3] ? ' saved' : ''}`} onClick={(e) => saveAgenda(3, e)}><Ic.Calendar width="10" height="10" />{tlSaved[3] ? 'na agenda' : 'salvar agenda'}</button>
            </div>
          </div>
        </div>
        <div className="tl-item" onClick={() => setBookingOpen({ eyebrow: "Endocrinologia", title: "Vitamina D · agendar" })}>
          <div className="tl-time">—</div>
          <div className="tl-card">
            <div className="pretitle">Pendência · saúde</div>
            <h4>Agendar endócrino (vit. D 22 ng/mL)</h4>
            <div className="meta mono">Especialista Vital · 2 horários</div>
            <div className="tl-actions">
              <button className={`tl-action${tlAlerts[4] ? ' on' : ''}`} onClick={(e) => toggleAlert(4, e)}><Ic.Bell width="10" height="10" />{tlAlerts[4] ? 'alerta ativo' : 'ativar alerta'}</button>
              <button className={`tl-action${tlSaved[4] ? ' saved' : ''}`} onClick={(e) => saveAgenda(4, e)}><Ic.Calendar width="10" height="10" />{tlSaved[4] ? 'na agenda' : 'salvar agenda'}</button>
            </div>
          </div>
        </div>
      </div>

      {/* CONSULT FEATURE CARD — monetization wedge, goal-anchored */}
      <button className="card feature mb-24"
              style={{ width: "100%", textAlign: "left", fontFamily: "inherit", color: "var(--ink)", padding: 22, cursor: "pointer" }}
              onClick={() => setBookingOpen({ eyebrow: consult.specialist, title: `Consulta com ${consult.specialist}` })}>
        <div className="eyebrow mb-12" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--plasma)' }}>
          <span className="orb sm" />{consult.eyebrow}
        </div>
        <div className="h2" style={{ marginBottom: 8, fontSize: 22, lineHeight: 1.2 }}>
          {consult.specialist} vai <em style={{ background: 'var(--grad-plasma)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontStyle: 'normal' }}>acelerar</em> seus resultados.
        </div>
        <div className="body mb-16" style={{ color: 'var(--ink-soft)', fontSize: 13.5 }}>{consult.reason}</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="brief-pill primary">Agendar consulta <Ic.ArrowR width="12" height="12" /></span>
            <span className="brief-pill">Ver mais</span>
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <div className="mono" style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)', letterSpacing: '-0.02em' }}>{consult.price}</div>
            <div className="tiny mono" style={{ color: 'var(--muted)', marginTop: 2 }}>{consult.slot}</div>
          </div>
        </div>
      </button>

      {/* QUICK ACTIONS */}
      <div className="label mb-12">Atalhos</div>
      <div className="quick-grid mb-24">
        <button className="quick" onClick={() => setCheckinOpen(true)}>
          <div className="icon-circle plasma"><Ic.Mic width="18" height="18" /></div>
          <div>
            <div className="quick-name">Check-in 90s</div>
            <div className="quick-meta">voz · vídeo · texto</div>
          </div>
        </button>
        <button className="quick" onClick={() => setCartOpen(true)}>
          <div className="icon-circle violet"><Ic.Cart width="18" height="18" /></div>
          <div>
            <div className="quick-name">Lista da semana</div>
            <div className="quick-meta">23 itens · R$ 287</div>
          </div>
        </button>
        <button className="quick" onClick={() => setTab("saude")}>
          <div className="icon-circle leaf"><Ic.Pulse width="18" height="18" /></div>
          <div>
            <div className="quick-name">Meu progresso</div>
            <div className="quick-meta">saúde · evolução</div>
          </div>
        </button>
        <button className="quick" onClick={() => openMaestro({ from: "diagnostico" })}>
          <div className="icon-circle gold"><Ic.Sparkles width="18" height="18" /></div>
          <div>
            <div className="quick-name">Diagnóstico</div>
            <div className="quick-meta">resumo do mês</div>
          </div>
        </button>
      </div>

      {/* INSIGHT */}
      <div className="insight">
        <blockquote>
          {isBad
            ? <>Você dormiu menos. Reduzi treino e troquei o almoço por <em>menos inflamatório</em>.</>
            : <>Seu colesterol caiu <em>9%</em> em 3 meses. O café da manhã novo está funcionando — mantenha.</>}
        </blockquote>
        <cite>{isBad ? "Maestro · ajuste do dia" : "Insight semanal"}</cite>
      </div>
    </section>
  );
}

window.ScreenHome = ScreenHome;
