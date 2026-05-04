// ── TREINO ─ overview hub + gym detail + active workout + modalidades ──
const { useState: useST, useEffect: useET } = React;

const MODALITIES = [
  { id: 'crossfit',   name: 'CrossFit',  IC: Ic.Zap,    color: 'var(--plasma)' },
  { id: 'tennis',     name: 'Tênis',     IC: Ic.Target, color: 'var(--leaf)' },
  { id: 'swimming',   name: 'Natação',   IC: Ic.Drop,   color: 'var(--violet)' },
  { id: 'kickboxing', name: 'Kickboxing',IC: Ic.Fire,   color: 'var(--plasma)' },
  { id: 'muaythai',   name: 'Muay Thai', IC: Ic.Fire,   color: 'var(--golden)' },
  { id: 'run',        name: 'Corrida',   IC: Ic.Run,    color: 'var(--leaf)' },
  { id: 'yoga',       name: 'Yoga',      IC: Ic.Moon,   color: 'var(--violet)' },
  { id: 'cycle',      name: 'Ciclismo',  IC: Ic.Zap,    color: 'var(--golden)' },
];

const MODALITY_OBJECTIVES = {
  run:       ["Condicionamento", "Emagrecimento", "Corrida de rua", "Trail run", "Velocidade"],
  swimming:  ["Condicionamento", "Reabilitação", "Distância", "Competição"],
  muaythai:  ["Defesa pessoal", "Condicionamento", "Competição", "Fitness"],
  kickboxing:["Defesa pessoal", "Condicionamento", "Competição", "Fitness"],
  tennis:    ["Recreativo", "Ranking amador", "Condicionamento", "Iniciante"],
  crossfit:  ["Condicionamento geral", "Emagrecimento", "Força", "Competição"],
  yoga:      ["Flexibilidade", "Meditação / mental", "Força", "Recuperação"],
  cycle:     ["Passeio", "MTB · trilha", "Speed · asfalto", "Condicionamento"],
};

const BADGE_META = {
  essential:   { label: "Essencial",        color: 'var(--plasma)' },
  recommended: { label: "Maestro recomenda", color: 'var(--golden)' },
  boosts:      { label: "Potencializa",      color: 'var(--violet)' },
};

const MODALITY_PRODUCTS = {
  run: [
    { name: "Tênis corrida · Asics Gel-Nimbus", price: "649", badge: "essential",   reason: "Sem amortecimento adequado o risco de lesão é alto." },
    { name: "BCAA 2:1:1 · 300g",                price: "89",  badge: "recommended", reason: "Reduz degradação muscular em corridas acima de 40min." },
    { name: "Garmin Forerunner 55 · GPS",       price: "1.190",badge: "boosts",     reason: "Monitora pace e FC para evoluir com dados reais." },
  ],
  swimming: [
    { name: "Óculos Arena Cobra · anti-embaçante", price: "149", badge: "essential",   reason: "Visibilidade e proteção — básico para a prática." },
    { name: "Palmar FINIS · resistência",           price: "79",  badge: "recommended", reason: "Fortalece puxada e acelera ganho de técnica." },
    { name: "Touca silicone performance",           price: "35",  badge: "boosts",      reason: "Reduz arrasto e protege o cabelo do cloro." },
  ],
  muaythai: [
    { name: "Luvas Muay Thai · Everlast 12oz", price: "289", badge: "essential",   reason: "Proteção obrigatória para sparring e saco." },
    { name: "Bandagem elástica · par 4m",      price: "49",  badge: "essential",   reason: "Suporte dos pulsos — evita lesões comuns em iniciantes." },
    { name: "Protetor de canela + pé",         price: "189", badge: "recommended", reason: "Indispensável para sparring a partir da 2ª semana." },
  ],
  kickboxing: [
    { name: "Luvas kickboxing · Rudel Pro", price: "259", badge: "essential",   reason: "Proteção obrigatória para golpes." },
    { name: "Caneleira kickboxing · adulto", price: "129", badge: "essential",   reason: "Chutes sem proteção de canela causam lesão rápida." },
    { name: "Bucal duplo proteção",          price: "45",  badge: "recommended", reason: "Proteção dentária recomendada para qualquer sparring." },
  ],
  tennis: [
    { name: "Raquete Wilson Clash 100",  price: "1.199", badge: "essential",   reason: "Raquete correta evita lesão no cotovelo." },
    { name: "Overgrip Wilson · pack c/3",price: "35",    badge: "recommended", reason: "Grip seco melhora controle e reduz esforço no pulso." },
    { name: "Bolas Penn ATP · tubo c/3", price: "49",    badge: "boosts",      reason: "Qualidade de bola afeta diretamente o desenvolvimento." },
  ],
  crossfit: [
    { name: "Tênis Reebok Nano X3",      price: "599", badge: "essential",   reason: "Sole plano e estabilidade lateral são críticos no WOD." },
    { name: "Knee sleeves 7mm · par",    price: "189", badge: "recommended", reason: "Proteção no agachamento — prevenção de lesão no joelho." },
    { name: "Corda speed · Rx Smart Gear",price: "129",badge: "boosts",      reason: "Corda ajustável facilita Double Under desde o início." },
  ],
  yoga: [
    { name: "Tapete yoga premium 6mm", price: "199", badge: "essential",   reason: "Antiderrapante e espessura certa para articulações." },
    { name: "Bloco EVA + alça de ioga", price: "79",  badge: "recommended", reason: "Apoio nos asanas — essencial para iniciantes e avançados." },
  ],
  cycle: [
    { name: "Capacete ciclismo MTB · Giro", price: "349", badge: "essential",   reason: "Segurança mínima para qualquer saída de bike." },
    { name: "Luvas gel antivibração",       price: "89",  badge: "recommended", reason: "Protege nervos palmares em saídas longas." },
    { name: "Eletrólitos Sport · 30 sachês",price: "69",  badge: "boosts",      reason: "Hidratação otimizada evita queda de performance." },
  ],
};

const MODALITY_SUPPS = {
  run:       ["BCAA · recuperação muscular", "Eletrólitos · hidratação", "Cafeína · performance"],
  swimming:  ["Vitamina D3 · já no protocolo", "Magnésio · recuperação"],
  muaythai:  ["Whey isolado · reparo muscular", "Colágeno · articulações", "Vitamina C"],
  kickboxing:["Whey isolado · reparo muscular", "Creatina · explosão", "Colágeno"],
  tennis:    ["Eletrólitos · hidratação", "Cafeína · foco", "BCAA"],
  crossfit:  ["Creatina · já no protocolo", "Whey · pós-treino", "Pré-treino cafeína"],
  yoga:      ["Magnésio · relaxamento", "Vitamina D3 · já no protocolo"],
  cycle:     ["Eletrólitos · essencial em bike", "BCAA · endurance", "Vitamina B12"],
};

const WEEK_SCHEDULE = [
  { key: 'seg', label: 'Seg', date: '11', gymSessions: ['Peito + tríceps · 07:00'] },
  { key: 'ter', label: 'Ter', date: '12', gymSessions: [] },
  { key: 'qua', label: 'Qua', date: '13', gymSessions: ['Costas + bíceps · 07:00'] },
  { key: 'qui', label: 'Qui', date: '14', gymSessions: [] },
  { key: 'sex', label: 'Sex', date: '15', gymSessions: ['Pernas · 07:00'] },
  { key: 'sab', label: 'Sáb', date: '16', gymSessions: [] },
  { key: 'dom', label: 'Dom', date: '17', gymSessions: [] },
];

const HISTORY = [
  { date: "Qui · 30 out", type: "Musculação",  label: "Costas + bíceps",    duration: "52min", metric: "11.8t levantadas",  IC: Ic.Dumb },
  { date: "Ter · 28 out", type: "Muay Thai",   label: "Sparring + técnica", duration: "68min", metric: "RPE médio 8",       IC: Ic.Fire },
  { date: "Seg · 27 out", type: "Musculação",  label: "Pernas",             duration: "55min", metric: "14.2t levantadas",  IC: Ic.Dumb },
  { date: "Sáb · 25 out", type: "Natação",     label: "Livre + crawl",      duration: "45min", metric: "1.8km percorridos", IC: Ic.Drop },
];

const getAnalysis = (m, answers) => {
  const exp = answers.experience;
  const goal = answers.goal || 'seu objetivo';
  if (exp === 'beginner')     return `Começar em ${m.name} é ótima decisão. Recomendo 2–3 sessões de 30–40min por semana. Progrida em volume antes de intensidade — isso previne lesões.`;
  if (exp === 'intermediate') return `Com sua experiência em ${m.name}, vou estruturar periodização focada em ${goal}. 3–4 sessões semanais com variação de carga e intensidade.`;
  return `Nível avançado em ${m.name}. Vou cruzar sono e HRV para otimizar recuperação e prevenir overtraining.`;
};

function ScreenTreino() {
  const { tab, exercises, openMaestro, showToast, tweaks } = useApp();

  // Navigation: null = overview, 'gym' = gym detail, 'history' = full history
  const [detailView, setDetailView] = useST(null);

  // Gym active workout
  const [active, setActive] = useST(false); // false | 'gym' | 'modality'
  const [exIdx, setExIdx] = useST(0);
  const [setIdx, setSetIdx] = useST(0);
  const [perfTags, setPerfTags] = useST({});
  const [pendingPerf, setPendingPerf] = useST(false);
  const [restSecs, setRestSecs] = useST(null);
  const [prHit, setPrHit] = useST(null);

  // Modality active
  const [activeModality, setActiveModality] = useST(null);
  const [modalityElapsed, setModalityElapsed] = useST(0);

  // Prepare sheet
  const [sheetOpen, setSheetOpen] = useST(false);
  const [prepModality, setPrepModality] = useST(null);
  const [prepStep, setPrepStep] = useST(0);
  const [prepAnswers, setPrepAnswers] = useST({ experience: null, goal: null, hasWorkout: null });
  const [agendaDays, setAgendaDays] = useST([]);
  const [agendaTime, setAgendaTime] = useST(null);
  const [agendaItems, setAgendaItems] = useST([]);

  // Timers — must be before any early return
  useET(() => {
    if (!restSecs) return;
    const t = setTimeout(() => setRestSecs(s => s <= 1 ? null : s - 1), 1000);
    return () => clearTimeout(t);
  }, [restSecs]);

  useET(() => {
    if (active !== 'modality') return;
    const t = setInterval(() => setModalityElapsed(s => s + 1), 1000);
    return () => clearInterval(t);
  }, [active]);

  if (tab !== "treino") return null;

  const isBad = tweaks.dataState === "badday";
  const ex = exercises[exIdx];
  const fmtTime = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  // ── Handlers ─────────────────────────────────────
  const startGym = () => { setActive('gym'); setExIdx(0); setSetIdx(0); setPerfTags({}); setRestSecs(null); setPendingPerf(false); };
  const stopGym  = () => { setActive(false); setExIdx(0); setSetIdx(0); setPendingPerf(false); setRestSecs(null); showToast("Treino pausado"); };
  const handleSerieFeita = () => setPendingPerf(true);

  const handlePerfTag = (tag) => {
    const key = `${exIdx}-${setIdx}`;
    const newTags = { ...perfTags, [key]: tag };
    setPerfTags(newTags);
    setPendingPerf(false);
    setRestSecs(ex.rest);
    const easyCount = Object.entries(newTags).filter(([k, v]) => k.startsWith(`${exIdx}-`) && v === 'easy').length;
    if (easyCount === 2) showToast(`Maestro · +2.5kg sugerido para ${ex.name.split('·')[0].trim()}`);
    if (setIdx + 1 < ex.sets) {
      setSetIdx(setIdx + 1);
    } else {
      if (exIdx === 0) { setPrHit(ex.name.split('·')[0].trim()); setTimeout(() => setPrHit(null), 2800); }
      if (exIdx + 1 < exercises.length) { setExIdx(exIdx + 1); setSetIdx(0); }
      else { setActive(false); setExIdx(0); setSetIdx(0); showToast("Treino completo · 50min · 12.4t 🏆"); }
    }
  };

  const openPicker = () => { setPrepModality(null); setPrepStep(0); setSheetOpen(true); };
  const closeSheet = () => { setSheetOpen(false); setPrepModality(null); };
  const selectModality = (m) => { setPrepModality(m); setPrepStep(0); setPrepAnswers({ experience: null, goal: null, hasWorkout: null }); setAgendaDays([]); setAgendaTime(null); };
  const startModalityNow = (m) => { const mod = m || prepModality; closeSheet(); setActiveModality({ ...mod, rpe: null }); setModalityElapsed(0); setActive('modality'); };
  const finishModality = () => { showToast(`${activeModality.name} finalizado · ${fmtTime(modalityElapsed)}`); setActive(false); setActiveModality(null); setModalityElapsed(0); };

  const confirmAgenda = () => {
    if (!agendaDays.length || !agendaTime) return;
    const dayLabels = agendaDays.map(k => WEEK_SCHEDULE.find(d => d.key === k)?.label).filter(Boolean).join(' · ');
    setAgendaItems(items => [...items, {
      modality: prepModality.name, IC: prepModality.IC, color: prepModality.color,
      recurringDays: agendaDays, dayLabels, time: agendaTime, goal: prepAnswers.goal,
    }]);
    showToast(`${prepModality.name} · ${dayLabels} · ${agendaTime} toda semana`);
    closeSheet();
  };

  const getDaySessions = (dayKey) => {
    const base = WEEK_SCHEDULE.find(d => d.key === dayKey);
    const user = agendaItems.filter(a => (a.recurringDays || []).includes(dayKey)).map(a => `${a.modality} · ${a.time}`);
    return [...(base ? base.gymSessions : []), ...user];
  };

  const objs     = prepModality ? (MODALITY_OBJECTIVES[prepModality.id] || ["Condicionamento", "Emagrecimento", "Performance", "Recreativo"]) : [];
  const products = prepModality ? (MODALITY_PRODUCTS[prepModality.id] || []) : [];
  const supps    = prepModality ? (MODALITY_SUPPS[prepModality.id] || []) : [];
  const analysis = prepModality ? getAnalysis(prepModality, prepAnswers) : '';
  const canAdvance = prepAnswers.experience && prepAnswers.goal && prepAnswers.hasWorkout;

  // ── Active gym ────────────────────────────────────
  if (active === 'gym') return (
    <section className="screen active workout-active" data-screen-label="04 Treino · ativo">
      <div className="row-between mb-24" style={{ padding: "0 4px" }}>
        <div><div className="eyebrow">Exercício {exIdx + 1}/{exercises.length}</div><div className="h3 mt-12">{ex.name}</div></div>
        <button className="btn-mini" onClick={stopGym}><Ic.X width="14" height="14" /></button>
      </div>

      {prHit && (
        <div className="card glass mb-16" style={{ padding: 18, textAlign: 'center', borderColor: 'rgba(242,201,76,0.4)', background: 'rgba(242,201,76,0.06)' }}>
          <div style={{ fontSize: 22, marginBottom: 6 }}>🏆</div>
          <div style={{ fontWeight: 600, color: 'var(--golden)', fontSize: 15 }}>Novo PR!</div>
          <div className="tiny mono" style={{ color: 'var(--muted)', marginTop: 4 }}>{prHit} · marca batida</div>
        </div>
      )}

      <div className="set-card">
        <div style={{ textAlign: 'center' }}>
          <div className="label">Série {setIdx + 1} de {ex.sets}</div>
          <div className="set-target">{ex.reps}<em>×</em><small>{ex.kg} · descanso {ex.rest}s</small></div>
          <div className="set-list">
            {Array.from({ length: ex.sets }).map((_, i) => {
              const t = perfTags[`${exIdx}-${i}`];
              return (
                <div key={i} className={`set-pill ${i < setIdx ? 'done' : i === setIdx ? 'now' : ''}`}>
                  {i < setIdx ? (t === 'easy' ? '↑' : t === 'hard' ? '↓' : <Ic.Check width="14" height="14" />) : i + 1}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {restSecs > 0 && (
        <div style={{ textAlign: 'center', padding: '16px 0', marginBottom: 8 }}>
          <div className="tiny mono" style={{ color: 'var(--muted)', letterSpacing: '0.08em', marginBottom: 6 }}>DESCANSANDO</div>
          <div style={{ fontSize: 40, fontFamily: 'var(--mono)', fontWeight: 500, letterSpacing: '-0.05em', color: restSecs <= 10 ? 'var(--golden)' : 'var(--ink)', lineHeight: 1 }}>{fmtTime(restSecs)}</div>
        </div>
      )}

      {pendingPerf && !restSecs && (
        <div style={{ marginBottom: 16 }}>
          <div className="tiny mono" style={{ color: 'var(--muted)', textAlign: 'center', marginBottom: 10, letterSpacing: '0.08em' }}>COMO FOI?</div>
          <div style={{ display: 'flex', gap: 8 }}>
            {[['easy','Fácil','var(--leaf)'],['ok','Ok','var(--golden)'],['hard','Pesado','var(--plasma)']].map(([key, label, color]) => (
              <button key={key} onClick={() => handlePerfTag(key)}
                      style={{ flex: 1, padding: '11px 0', background: 'var(--surface)', border: `1px solid ${color}55`, borderRadius: 10, color, fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer', letterSpacing: '-0.01em' }}>
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {!pendingPerf && !restSecs && (
        <button className="btn plasma mb-12" onClick={handleSerieFeita}>
          <Ic.Check width="16" height="16" /> série feita
        </button>
      )}
      <button className="btn ghost" onClick={() => openMaestro({ from: "treino-ativo" })}>
        <Ic.Sparkles width="14" height="14" /> não consigo terminar
      </button>
    </section>
  );

  // ── Active modality ───────────────────────────────
  if (active === 'modality' && activeModality) {
    const MIcon = activeModality.IC;
    return (
      <section className="screen active workout-active" data-screen-label="04 Treino · modalidade">
        <div className="row-between mb-24" style={{ padding: "0 4px" }}>
          <div><div className="eyebrow">Sessão ativa</div><div className="h3 mt-12">{activeModality.name}</div></div>
          <button className="btn-mini" onClick={() => { setActive(false); setActiveModality(null); setModalityElapsed(0); showToast("Sessão pausada"); }}>
            <Ic.X width="14" height="14" />
          </button>
        </div>
        <div style={{ textAlign: 'center', padding: '40px 0 32px' }}>
          <div style={{ width: 54, height: 54, borderRadius: 16, background: `${activeModality.color}1a`, border: `1.5px solid ${activeModality.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', color: activeModality.color }}>
            <MIcon width={24} height={24} />
          </div>
          <div style={{ fontSize: 54, fontFamily: 'var(--mono)', fontWeight: 500, letterSpacing: '-0.05em', color: 'var(--ink)', lineHeight: 1 }}>{fmtTime(modalityElapsed)}</div>
          <div className="tiny mono" style={{ color: 'var(--muted)', marginTop: 10, letterSpacing: '0.08em' }}>EM ANDAMENTO</div>
        </div>
        <div style={{ marginBottom: 28 }}>
          <div className="tiny mono" style={{ color: 'var(--muted)', textAlign: 'center', marginBottom: 12, letterSpacing: '0.08em' }}>INTENSIDADE</div>
          <div style={{ display: 'flex', gap: 8 }}>
            {[['light','Leve','var(--violet)'],['moderate','Moderado','var(--golden)'],['intense','Intenso','var(--plasma)']].map(([key, label, color]) => (
              <button key={key} onClick={() => setActiveModality(m => ({ ...m, rpe: key }))}
                      style={{ flex: 1, padding: '11px 0', background: activeModality.rpe === key ? `${color}1a` : 'var(--surface)', border: `1px solid ${activeModality.rpe === key ? color : 'var(--hairline)'}`, borderRadius: 10, color: activeModality.rpe === key ? color : 'var(--ink-soft)', fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer', letterSpacing: '-0.01em' }}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <button className="btn plasma" onClick={finishModality}><Ic.Check width="16" height="16" /> finalizar sessão</button>
      </section>
    );
  }

  // ── Gym detail ────────────────────────────────────
  if (detailView === 'gym') return (
    <section className="screen active" data-screen-label="04 Treino · musculação">
      <button onClick={() => setDetailView(null)}
              style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'var(--muted)', fontFamily: 'inherit', fontSize: 13, cursor: 'pointer', padding: '0 0 20px', letterSpacing: '-0.01em' }}>
        <Ic.ArrowR width="13" height="13" style={{ transform: 'rotate(180deg)' }} /> Voltar
      </button>

      {isBad && (
        <button className="card glass mb-16" style={{ width: "100%", textAlign: "left", fontFamily: "inherit", color: "var(--ink)", padding: 16, display: "flex", gap: 12, alignItems: "center", cursor: "pointer", borderColor: "rgba(255,79,139,0.22)" }}
                onClick={() => openMaestro({ from: "treino" })}>
          <span className="orb sm" />
          <div style={{ flex: 1 }}>
            <div className="tiny mono" style={{ color: 'var(--pulse)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 3 }}>Maestro · ajuste</div>
            <div style={{ fontSize: 13.5, letterSpacing: '-0.01em' }}>Sono curto. Reduzi <em style={{ color: 'var(--pulse)', fontStyle: 'normal', fontWeight: 600 }}>20% da carga</em>.</div>
          </div>
          <Ic.ArrowR width="14" height="14" style={{ color: 'var(--muted)' }} />
        </button>
      )}

      <div className="card feature mb-24" style={{ padding: 22 }}>
        <div className="eyebrow mb-8">Sessão de hoje · musculação</div>
        <div className="h1" style={{ fontSize: 32, lineHeight: 1, marginBottom: 8 }}>Peito + <em>tríceps</em></div>
        <div className="body mb-12">5 exercícios · 50min</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
          <span className="tag"><span className="dot"></span>Hipertrofia</span>
          <span className="tag dim">Vol médio</span>
          <span className="tag dim">RPE 7</span>
        </div>
        <div className="tiny mono" style={{ color: 'var(--muted)', marginBottom: 8, letterSpacing: '0.06em' }}>PROGRAMA · SEMANA 3 DE 8</div>
        <div style={{ display: 'flex', gap: 3 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i < 2 ? 'var(--leaf)' : i === 2 ? 'var(--plasma)' : 'var(--surface-3)', opacity: i > 2 ? 0.35 : 1 }} />
          ))}
        </div>
      </div>

      <button className="btn plasma mb-24" onClick={startGym}>
        <Ic.Zap width="16" height="16" /> começar treino
      </button>

      <div className="row-between mb-12">
        <div className="label">Exercícios</div>
        <button className="tiny" style={{ color: 'var(--plasma)', background: 'none', border: 'none', fontFamily: 'inherit', cursor: 'pointer', fontWeight: 500 }} onClick={() => openMaestro({ from: "treino-edit" })}>trocar →</button>
      </div>
      <div className="card mb-24" style={{ padding: "4px 18px" }}>
        {exercises.map((e, i) => (
          <div key={i} className="exercise">
            <div className="ex-num">{String(i + 1).padStart(2, '0')}</div>
            <div className="ex-body"><div className="ex-name">{e.name}</div><div className="ex-meta">{e.sets}×{e.reps} · {e.kg} · {e.rest}s</div></div>
            <Ic.ArrowR width="14" height="14" style={{ color: 'var(--muted)' }} />
          </div>
        ))}
      </div>

      <div className="label mb-12">Esta semana</div>
      <div className="stat-grid mb-16">
        <div className="stat"><div className="label">Sessões</div><div className="v">3<small>/5</small></div><div className="delta">em ritmo</div></div>
        <div className="stat"><div className="label">Volume</div><div className="v">12.4<small>t</small></div><div className="delta">▲ 8%</div></div>
        <div className="stat"><div className="label">PR</div><div className="v">2</div><div className="delta">essa sem</div></div>
      </div>

      <div className="insight">
        <blockquote>Você levantou <em>+8%</em> em supino vs mês passado. Próximo PR: <em>+5kg</em> em 3 sessões.</blockquote>
        <cite>Maestro · evolução</cite>
      </div>
    </section>
  );

  // ── History detail ────────────────────────────────
  if (detailView === 'history') return (
    <section className="screen active" data-screen-label="04 Treino · histórico">
      <button onClick={() => setDetailView(null)}
              style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'var(--muted)', fontFamily: 'inherit', fontSize: 13, cursor: 'pointer', padding: '0 0 20px', letterSpacing: '-0.01em' }}>
        <Ic.ArrowR width="13" height="13" style={{ transform: 'rotate(180deg)' }} /> Voltar
      </button>
      <div className="label mb-12">Últimas sessões</div>
      <div className="card mb-20" style={{ padding: 0, overflow: 'hidden' }}>
        {HISTORY.map((h, i) => {
          const HIC = h.IC;
          return (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '44px 1fr auto', gap: 12, padding: '16px 18px', borderBottom: i < HISTORY.length - 1 ? '1px solid var(--hairline)' : 'none', alignItems: 'center' }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-soft)' }}>
                <HIC width={16} height={16} />
              </div>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--ink)', letterSpacing: '-0.01em' }}>{h.label}</div>
                <div className="tiny mono" style={{ marginTop: 3, color: 'var(--muted)' }}>{h.type} · {h.date}</div>
                <div className="tiny mono" style={{ marginTop: 1, color: 'var(--muted)' }}>{h.duration} · {h.metric}</div>
              </div>
              <Ic.ArrowR width="14" height="14" style={{ color: 'var(--muted)' }} />
            </div>
          );
        })}
      </div>
      <div className="insight">
        <blockquote>Você treinou <em>4 modalidades diferentes</em> nas últimas 2 semanas. Excelente variedade para recovery muscular.</blockquote>
        <cite>Maestro · análise</cite>
      </div>
    </section>
  );

  // ── Overview hub ─────────────────────────────────
  return (
    <section className="screen active" data-screen-label="04 Treino">
      <div className="screen-head">
        <div className="eyebrow">Pilar 03 · Movimento</div>
        <h1 className="h1" style={{ marginTop: 8 }}>Hoje<em>.</em></h1>
      </div>

      {isBad && (
        <button className="card glass mb-16" style={{ width: "100%", textAlign: "left", fontFamily: "inherit", color: "var(--ink)", padding: 14, display: "flex", gap: 12, alignItems: "center", cursor: "pointer", borderColor: "rgba(255,79,139,0.22)" }}
                onClick={() => openMaestro({ from: "treino" })}>
          <span className="orb sm" />
          <div style={{ flex: 1 }}>
            <div className="tiny mono" style={{ color: 'var(--pulse)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 2 }}>Maestro · ajuste</div>
            <div style={{ fontSize: 13, letterSpacing: '-0.01em' }}>Sono curto. <em style={{ color: 'var(--pulse)', fontStyle: 'normal', fontWeight: 600 }}>20% da carga</em> reduzida hoje.</div>
          </div>
          <Ic.ArrowR width="14" height="14" style={{ color: 'var(--muted)' }} />
        </button>
      )}

      {/* Today mini-dash — taps into gym detail */}
      <button onClick={() => setDetailView('gym')}
              className="card feature mb-22"
              style={{ width: '100%', textAlign: 'left', fontFamily: 'inherit', color: 'var(--ink)', padding: 20, cursor: 'pointer', display: 'block' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--plasma)', fontFamily: 'var(--mono)', letterSpacing: '0.06em', textTransform: 'uppercase', background: 'rgba(255,59,87,0.14)', padding: '3px 9px', borderRadius: 99, border: '1px solid rgba(255,59,87,0.28)' }}>Musculação</span>
            <span style={{ fontSize: 10.5, color: 'var(--muted)', fontFamily: 'var(--mono)', letterSpacing: '0.04em', background: 'var(--surface)', padding: '3px 9px', borderRadius: 99, border: '1px solid var(--hairline)' }}>Sem 3 / 8</span>
          </div>
          <Ic.ArrowR width="14" height="14" style={{ color: 'var(--muted)' }} />
        </div>
        <div style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.025em', marginBottom: 8, lineHeight: 1.1 }}>Peito + <em>tríceps</em></div>
        <div style={{ display: 'flex', gap: 12, marginBottom: 14 }}>
          {['5 exercícios', '50min', 'RPE 7'].map(t => (
            <span key={t} className="tiny mono" style={{ color: 'var(--muted)' }}>{t}</span>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 3 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i < 2 ? 'var(--leaf)' : i === 2 ? 'var(--plasma)' : 'var(--surface-3)', opacity: i > 2 ? 0.3 : 1 }} />
          ))}
        </div>
      </button>

      {/* Modality tiles */}
      <div className="label mb-12">Modalidades</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 28 }}>

        {/* Gym tile — always present */}
        <button onClick={() => setDetailView('gym')}
                style={{ display: 'flex', flexDirection: 'column', padding: 16, background: 'var(--surface)', border: '1px solid var(--hairline)', borderRadius: 16, textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', minHeight: 112 }}>
          <div style={{ width: 38, height: 38, borderRadius: 11, background: 'rgba(255,59,87,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--plasma)', marginBottom: 10 }}>
            <Ic.Dumb width={20} height={20} />
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink)', letterSpacing: '-0.01em', marginBottom: 5, flex: 1 }}>Musculação</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--leaf)', flexShrink: 0 }} />
            <span style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--mono)', letterSpacing: '-0.01em' }}>Hoje · 07:00</span>
          </div>
        </button>

        {/* Agenda item tiles */}
        {agendaItems.map((a, i) => {
          const AIC = a.IC;
          const isToday = (a.recurringDays || []).includes('seg');
          return (
            <button key={i} onClick={() => isToday ? startModalityNow(a) : showToast(`${a.modality} · ${a.dayLabels} · ${a.time}`)}
                    style={{ display: 'flex', flexDirection: 'column', padding: 16, background: 'var(--surface)', border: '1px solid var(--hairline)', borderRadius: 16, textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', minHeight: 112 }}>
              <div style={{ width: 38, height: 38, borderRadius: 11, background: `${a.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: a.color, marginBottom: 10 }}>
                <AIC width={20} height={20} />
              </div>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink)', letterSpacing: '-0.01em', marginBottom: 5, flex: 1 }}>{a.modality}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: isToday ? 'var(--leaf)' : 'var(--muted)', flexShrink: 0 }} />
                <span style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--mono)', letterSpacing: '-0.01em' }}>{a.dayLabels} · {a.time}</span>
              </div>
            </button>
          );
        })}

        {/* + Add tile */}
        <button onClick={openPicker}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 16, background: 'transparent', border: '1.5px dashed var(--hairline)', borderRadius: 16, cursor: 'pointer', fontFamily: 'inherit', minHeight: 112 }}>
          <div style={{ width: 38, height: 38, borderRadius: 11, background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>
            <Ic.Plus width={18} height={18} />
          </div>
          <span style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 500, letterSpacing: '-0.01em' }}>Adicionar</span>
        </button>
      </div>

      {/* Compact recent sessions */}
      <div className="row-between mb-12">
        <div className="label">Recentes</div>
        <button className="tiny" style={{ color: 'var(--muted)', background: 'none', border: 'none', fontFamily: 'inherit', cursor: 'pointer', fontSize: 12 }} onClick={() => setDetailView('history')}>ver todos →</button>
      </div>
      <div className="card" style={{ padding: "4px 18px" }}>
        {HISTORY.slice(0, 3).map((h, i) => {
          const HIC = h.IC;
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: i < 2 ? '1px solid var(--hairline)' : 'none' }}>
              <div style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-soft)', flexShrink: 0 }}>
                <HIC width={14} height={14} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--ink)', letterSpacing: '-0.01em' }}>{h.label}</div>
                <div className="tiny mono" style={{ color: 'var(--muted)', marginTop: 2 }}>{h.type} · {h.date} · {h.duration}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Sheet: picker + prepare flow ─────────────── */}
      {sheetOpen && (
        <>
          <div className="sheet-backdrop" onClick={closeSheet} />
          <div className="sheet" style={{ maxHeight: '92vh', overflowY: 'auto' }}>
            <div className="sheet-handle" />

            {/* Picker */}
            {!prepModality && (
              <>
                <div className="sheet-head">
                  <div className="eyebrow" style={{ marginBottom: 4 }}>Treino extra</div>
                  <div className="h2" style={{ paddingRight: 32 }}>Qual modalidade?</div>
                </div>
                <div style={{ padding: '0 20px 32px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                  {MODALITIES.map(m => {
                    const MIC = m.IC;
                    return (
                      <button key={m.id} onClick={() => selectModality(m)}
                              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '14px 8px', background: 'var(--surface)', border: '1px solid var(--hairline)', borderRadius: 14, cursor: 'pointer', fontFamily: 'inherit' }}>
                        <div style={{ width: 38, height: 38, borderRadius: 10, background: `${m.color}1a`, border: `1px solid ${m.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: m.color }}>
                          <MIC width={18} height={18} />
                        </div>
                        <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--ink)', letterSpacing: '-0.01em', textAlign: 'center', lineHeight: 1.3 }}>{m.name}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* Step 0: Questionnaire */}
            {prepModality && prepStep === 0 && (() => {
              const MIcon = prepModality.IC;
              return (
                <div style={{ padding: '0 20px 32px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 12, background: `${prepModality.color}1a`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: prepModality.color }}>
                      <MIcon width={20} height={20} />
                    </div>
                    <div><div className="eyebrow" style={{ marginBottom: 2 }}>Prepare-se</div><div className="h2">{prepModality.name}</div></div>
                  </div>

                  <div style={{ marginBottom: 20 }}>
                    <div className="label mb-10">Você já pratica?</div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {[['beginner','Estou começando'],['intermediate','Sim, < 2 anos'],['advanced','Sim, > 2 anos']].map(([key, label]) => (
                        <button key={key} onClick={() => setPrepAnswers(a => ({ ...a, experience: key }))}
                                style={{ flex: 1, padding: '9px 6px', background: prepAnswers.experience === key ? `${prepModality.color}1a` : 'var(--surface)', border: `1px solid ${prepAnswers.experience === key ? prepModality.color : 'var(--hairline)'}`, borderRadius: 10, color: prepAnswers.experience === key ? prepModality.color : 'var(--ink-soft)', fontFamily: 'inherit', fontSize: 11.5, fontWeight: 500, cursor: 'pointer', letterSpacing: '-0.01em', lineHeight: 1.3 }}>
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginBottom: 20 }}>
                    <div className="label mb-10">Qual o objetivo?</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                      {objs.map(obj => (
                        <button key={obj} onClick={() => setPrepAnswers(a => ({ ...a, goal: obj }))}
                                style={{ padding: '7px 13px', background: prepAnswers.goal === obj ? `${prepModality.color}1a` : 'var(--surface)', border: `1px solid ${prepAnswers.goal === obj ? prepModality.color : 'var(--hairline)'}`, borderRadius: 99, color: prepAnswers.goal === obj ? prepModality.color : 'var(--ink-soft)', fontFamily: 'inherit', fontSize: 12, fontWeight: 500, cursor: 'pointer', letterSpacing: '-0.01em' }}>
                          {obj}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginBottom: 24 }}>
                    <div className="label mb-10">Tem ficha de treino?</div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {[['mine','Tenho minha ficha'],['maestro','Gerar com Maestro'],['free','Treino livre']].map(([key, label]) => (
                        <button key={key} onClick={() => setPrepAnswers(a => ({ ...a, hasWorkout: key }))}
                                style={{ flex: 1, padding: '9px 6px', background: prepAnswers.hasWorkout === key ? `${prepModality.color}1a` : 'var(--surface)', border: `1px solid ${prepAnswers.hasWorkout === key ? prepModality.color : 'var(--hairline)'}`, borderRadius: 10, color: prepAnswers.hasWorkout === key ? prepModality.color : 'var(--ink-soft)', fontFamily: 'inherit', fontSize: 11.5, fontWeight: 500, cursor: 'pointer', letterSpacing: '-0.01em', lineHeight: 1.3 }}>
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button className="btn plasma" style={{ opacity: canAdvance ? 1 : 0.4 }} onClick={() => { if (canAdvance) setPrepStep(1); }}>
                    Continuar →
                  </button>
                </div>
              );
            })()}

            {/* Step 1: Analysis + products */}
            {prepModality && prepStep === 1 && (() => {
              const MIcon = prepModality.IC;
              return (
                <div style={{ padding: '0 20px 32px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 12, background: `${prepModality.color}1a`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: prepModality.color }}>
                      <MIcon width={20} height={20} />
                    </div>
                    <div>
                      <div className="eyebrow" style={{ marginBottom: 2 }}>Maestro · {prepModality.name}</div>
                      <div style={{ fontSize: 13, color: 'var(--ink-soft)', letterSpacing: '-0.01em' }}>{prepAnswers.goal} · {prepAnswers.experience === 'beginner' ? 'iniciante' : prepAnswers.experience === 'intermediate' ? 'intermediário' : 'avançado'}</div>
                    </div>
                  </div>

                  <div className="card glass mb-22" style={{ padding: 16, borderColor: `${prepModality.color}33` }}>
                    <div className="tiny mono" style={{ color: prepModality.color, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Análise Maestro</div>
                    <p style={{ fontSize: 13.5, color: 'var(--ink)', letterSpacing: '-0.01em', lineHeight: 1.55, margin: 0 }}>{analysis}</p>
                  </div>

                  {products.length > 0 && (
                    <>
                      <div className="row-between mb-14">
                        <div className="label">O que você precisa</div>
                        <span className="tiny mono" style={{ color: 'var(--muted)' }}>Loja Vital</span>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 22 }}>
                        {products.map((p, i) => {
                          const bm = BADGE_META[p.badge] || BADGE_META.boosts;
                          return (
                            <div key={i} style={{ padding: '14px 16px', background: 'var(--surface)', borderRadius: 14, border: `1px solid ${p.badge === 'essential' ? `${bm.color}44` : 'var(--hairline)'}` }}>
                              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 9px', background: `${bm.color}18`, border: `1px solid ${bm.color}44`, borderRadius: 99, marginBottom: 8 }}>
                                <span style={{ width: 5, height: 5, borderRadius: '50%', background: bm.color, flexShrink: 0 }} />
                                <span style={{ fontSize: 10.5, fontWeight: 600, color: bm.color, letterSpacing: '0.04em', fontFamily: 'var(--mono)', textTransform: 'uppercase' }}>{bm.label}</span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                                <div style={{ flex: 1 }}>
                                  <div style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--ink)', letterSpacing: '-0.01em', marginBottom: 3 }}>{p.name}</div>
                                  <div style={{ fontSize: 12, color: 'var(--muted)', letterSpacing: '-0.005em', lineHeight: 1.4 }}>{p.reason}</div>
                                </div>
                                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)', letterSpacing: '-0.01em', marginBottom: 6 }}>R$ {p.price}</div>
                                  <button style={{ padding: '5px 11px', background: 'none', border: '1px solid var(--hairline)', borderRadius: 7, color: 'var(--plasma)', fontFamily: 'inherit', fontSize: 11.5, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap' }}
                                          onClick={() => showToast(`${p.name} · adicionado à lista`)}>+ lista</button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}

                  {supps.length > 0 && (
                    <>
                      <div className="label mb-10">Suplementos complementares</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 24 }}>
                        {supps.map((s, i) => (
                          <div key={i} style={{ padding: '6px 12px', background: 'var(--surface)', border: '1px solid var(--hairline)', borderRadius: 99, fontSize: 11.5, color: 'var(--ink-soft)', letterSpacing: '-0.01em' }}>{s}</div>
                        ))}
                      </div>
                    </>
                  )}

                  <div style={{ display: 'flex', gap: 10 }}>
                    <button className="btn ghost" style={{ flex: 1 }} onClick={() => setPrepStep(2)}>
                      <Ic.Calendar width="14" height="14" /> Agendar
                    </button>
                    <button className="btn plasma" style={{ flex: 1 }} onClick={() => startModalityNow()}>
                      <Ic.Zap width="14" height="14" /> Iniciar agora
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* Step 2: Recurring weekly routine */}
            {prepModality && prepStep === 2 && (() => {
              const MIcon = prepModality.IC;
              const canConfirm = agendaDays.length > 0 && agendaTime;
              const toggleDay = (key) => setAgendaDays(days =>
                days.includes(key) ? days.filter(k => k !== key) : [...days, key]
              );
              return (
                <div style={{ padding: '0 20px 32px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: `${prepModality.color}1a`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: prepModality.color }}>
                      <MIcon width={18} height={18} />
                    </div>
                    <div>
                      <div className="eyebrow" style={{ marginBottom: 2 }}>Rotina semanal · {prepModality.name}</div>
                      <div className="tiny mono" style={{ color: 'var(--muted)' }}>Vai se repetir toda semana</div>
                    </div>
                  </div>

                  {/* Multi-day selector */}
                  <div className="label mb-12">Quais dias da semana?</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, marginBottom: 24 }}>
                    {WEEK_SCHEDULE.map(d => {
                      const existing = getDaySessions(d.key);
                      const isSelected = agendaDays.includes(d.key);
                      return (
                        <button key={d.key} onClick={() => toggleDay(d.key)}
                                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, padding: '10px 4px 8px', background: isSelected ? `${prepModality.color}1a` : 'var(--surface)', border: `1.5px solid ${isSelected ? prepModality.color : 'var(--hairline)'}`, borderRadius: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
                          <span style={{ fontSize: 9.5, color: isSelected ? prepModality.color : 'var(--muted)', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{d.label}</span>
                          <span style={{ fontSize: 18, fontFamily: 'var(--mono)', fontWeight: 500, color: isSelected ? prepModality.color : 'var(--ink)', letterSpacing: '-0.04em', lineHeight: 1.1 }}>{d.date}</span>
                          <div style={{ display: 'flex', gap: 2, minHeight: 6, marginTop: 2 }}>
                            {existing.map((_, i) => (
                              <span key={i} style={{ width: 4, height: 4, borderRadius: '50%', background: isSelected ? prepModality.color : 'var(--muted)', opacity: 0.7 }} />
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Time picker */}
                  <div className="label mb-10">Horário fixo</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 20 }}>
                    {['06:00','07:00','08:00','09:00','17:00','18:00','19:00','20:00'].map(t => (
                      <button key={t} onClick={() => setAgendaTime(t)}
                              style={{ padding: '7px 14px', background: agendaTime === t ? `${prepModality.color}1a` : 'var(--surface)', border: `1px solid ${agendaTime === t ? prepModality.color : 'var(--hairline)'}`, borderRadius: 99, color: agendaTime === t ? prepModality.color : 'var(--ink-soft)', fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 500, cursor: 'pointer', letterSpacing: '-0.01em' }}>
                        {t}
                      </button>
                    ))}
                  </div>

                  {/* Routine summary */}
                  {canConfirm && (
                    <div style={{ padding: '12px 16px', background: `${prepModality.color}0f`, borderRadius: 12, border: `1px solid ${prepModality.color}33`, marginBottom: 20 }}>
                      <div className="tiny mono" style={{ color: prepModality.color, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 5 }}>Sua nova rotina</div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)', letterSpacing: '-0.01em' }}>
                        {prepModality.name} · {agendaDays.map(k => WEEK_SCHEDULE.find(d => d.key === k)?.label).join(' · ')} · {agendaTime}
                      </div>
                      <div className="tiny mono" style={{ color: 'var(--muted)', marginTop: 3 }}>Recorrente toda semana</div>
                    </div>
                  )}

                  {!agendaDays.length && (
                    <div className="tiny mono" style={{ color: 'var(--muted)', textAlign: 'center', padding: '8px 0 16px', letterSpacing: '0.04em' }}>Selecione ao menos um dia</div>
                  )}

                  <div style={{ display: 'flex', gap: 10 }}>
                    <button className="btn ghost" style={{ flex: 1 }} onClick={() => setPrepStep(1)}>← voltar</button>
                    <button className="btn plasma" style={{ flex: 1, opacity: canConfirm ? 1 : 0.4 }} onClick={confirmAgenda}>
                      <Ic.Calendar width="14" height="14" /> Salvar rotina
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </>
      )}
    </section>
  );
}

window.ScreenTreino = ScreenTreino;
