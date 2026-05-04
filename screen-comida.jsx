// ── COMIDA ─ daily + week + cart ────────────────────
const { useState: useSCm } = React;

function ScreenComida() {
  const { tab, meals, toggleMeal, setCartOpen, openMaestro, showToast, tweaks } = useApp();
  const [view, setView] = useSCm("today");
  const [waterMl, setWaterMl] = useSCm(1400);
  const [comiDifId, setComiDifId] = useSCm(null);
  const [comiText, setComiText] = useSCm("");
  const [photoState, setPhotoState] = useSCm(null); // null | 'processing' | 'done'
  const [photoKcal, setPhotoKcal] = useSCm(null);
  const [likedRecipes, setLikedRecipes] = useSCm([
    { id: 1, name: "Frango ao curry com coco", kcal: 490, tags: ["proteico", "anti-inflamatório"], liked: true },
    { id: 2, name: "Bowl de salmão com quinoa", kcal: 520, tags: ["ômega-3", "integral"], liked: true },
    { id: 3, name: "Omelete de espinafre com ricota", kcal: 320, tags: ["rápido", "proteico"], liked: null },
  ]);
  const [discovering, setDiscovering] = useSCm(false); // false | 'loading' | 'done'
  const [discoveredRecipes, setDiscoveredRecipes] = useSCm([]);
  const [mealFeedback, setMealFeedback] = useSCm({});

  if (tab !== "comida") return null;

  const state = tweaks.dataState || "regular";
  const doneCount = meals.filter(m => m.done).length;
  const totalKcal = meals.filter(m => m.done).reduce((a, m) => a + m.kcal, 0);
  const totalProtein = meals.filter(m => m.done).reduce((a, m) => a + m.protein, 0);

  // Maestro card — state-aware
  const maestroCards = {
    regular: {
      label: "Maestro · plano ativo",
      text: <>Triglicérides elevados. Adicionei <em style={{ color: 'var(--leaf)', fontStyle: 'normal', fontWeight: 600 }}>salmão no jantar</em> e reduzi carboidratos refinados hoje.</>,
      border: 'rgba(255,59,87,0.18)',
    },
    badday: {
      label: "Maestro · ajuste de hoje",
      text: <>Sono curto. Priorizei <em style={{ color: 'var(--violet)', fontStyle: 'normal', fontWeight: 600 }}>anti-inflamatórios</em> e reduzi pré-treino para compensar o cortisol elevado.</>,
      border: 'rgba(167,139,250,0.25)',
    },
    day1: {
      label: "Maestro · primeiro plano",
      text: <>Plano montado com foco no seu objetivo. <em style={{ color: 'var(--golden)', fontStyle: 'normal', fontWeight: 600 }}>Vit. D crítica</em> foi considerada — ômega-3 e folhas verdes em todos os dias.</>,
      border: 'rgba(242,201,76,0.22)',
    },
  };
  const mc = maestroCards[state] || maestroCards.regular;

  // Health context per meal — explains the "why" behind each dish
  const mealContext = {
    regular: {
      1: "Gordura boa do abacate ajuda a controlar os triglicérides.",
      2: "Iogurte · probiótico alinha com protocolo anti-inflamatório.",
      3: "Brócolis + frango · proteína magra e suporte à imunidade.",
      4: "Carbo rápido pré-estímulo · dentro da meta calórica de hoje.",
      5: "Salmão · ômega-3 essencial para seu perfil lipídico atual.",
    },
    badday: {
      1: "Abacate tem magnésio — ajuda a recuperar sono ruim.",
      2: "Probiótico reduz cortisol. Prioridade em dias de estresse.",
      3: "Almoço anti-inflamatório em resposta ao sono de 5h08.",
      4: "Carga calórica reduzida hoje por precaução — cortisol alto.",
      5: "Salmão · ômega-3 combate inflamação gerada por privação de sono.",
    },
    day1: {
      1: "Primeiro plano · base sólida para começar o protocolo.",
      2: "Snack proteico · mantém metabolismo ativo entre refeições.",
      3: "Almoço equilibrado · padrão do protocolo inicial.",
      4: "Pré-treino calibrado para o primeiro ciclo de 8 semanas.",
      5: "Jantar rico em vit. D · seu nível está crítico em 22 ng/mL.",
    },
  };
  const ctxMap = mealContext[state] || mealContext.regular;

  // Supplements timing — mirrors Saúde data
  const suppTiming = {
    regular: [
      { name: "Vit. D3", time: "manhã", color: 'var(--golden)' },
      { name: "Ômega-3", time: "almoço", color: 'var(--violet)' },
      { name: "Magnésio", time: "noite", color: 'var(--leaf)' },
    ],
    badday: [
      { name: "Ashwagandha", time: "manhã", color: 'var(--plasma)' },
      { name: "Vit. D3", time: "manhã", color: 'var(--golden)' },
      { name: "Magnésio", time: "noite", color: 'var(--leaf)' },
    ],
    day1: [
      { name: "Vit. D3 5k", time: "manhã", color: 'var(--golden)' },
      { name: "Ômega-3", time: "almoço", color: 'var(--violet)' },
      { name: "Zinco", time: "janta", color: 'var(--plasma)' },
    ],
  };
  const supps = suppTiming[state] || suppTiming.regular;

  const WEEK = [
    { day: "Seg", date: "11", focus: "Anti-inflamatório", kcal: 1980 },
    { day: "Ter", date: "12", focus: "Volume + força", kcal: 2200 },
    { day: "Qua", date: "13", focus: "Recovery", kcal: 2050 },
    { day: "Qui", date: "14", focus: "Anti-inflamatório", kcal: 1980 },
    { day: "Sex", date: "15", focus: "Volume", kcal: 2200 },
    { day: "Sáb", date: "16", focus: "Livre · controlado", kcal: 1900 },
    { day: "Dom", date: "17", focus: "Recovery", kcal: 1850 },
  ];

  const addWater = () => {
    setWaterMl(w => Math.min(w + 200, 4000));
    showToast("+200ml registrado");
  };

  const openComiDif = (mealId) => {
    setComiDifId(mealId);
    setComiText("");
    setPhotoState(null);
    setPhotoKcal(null);
  };

  const handlePhotoProcess = () => {
    setPhotoState('processing');
    const detected = Math.floor(Math.random() * 250) + 280;
    setTimeout(() => { setPhotoState('done'); setPhotoKcal(detected); }, 1600);
  };

  const handleComiDifSave = () => {
    if (!comiText.trim() && !photoKcal) return;
    showToast("Refeição registrada · Maestro vai analisar");
    setComiDifId(null);
    setComiText("");
    setPhotoState(null);
    setPhotoKcal(null);
  };

  const handleLike = (id, val) => setLikedRecipes(arr => arr.map(r => r.id === id ? { ...r, liked: val } : r));

  const handleMealFeedback = (id, val) => {
    setMealFeedback(prev => ({ ...prev, [id]: prev[id] === val ? null : val }));
    showToast(val === 'liked' ? "Boa! Maestro vai manter esse prato" : "Entendido · Maestro vai variar o cardápio");
  };

  const handleDiscover = () => {
    setDiscovering('loading');
    setTimeout(() => {
      setDiscoveredRecipes([
        { id: 10, name: "Tilápia grelhada com purê de batata-doce", kcal: 460, match: 94, tags: ["ômega-3", "integral"] },
        { id: 11, name: "Stir-fry de frango com gengibre e brócolis", kcal: 430, match: 91, tags: ["anti-inflamatório", "proteico"] },
        { id: 12, name: "Salada de quinoa com atum e avocado", kcal: 385, match: 88, tags: ["leve", "ômega-3"] },
      ]);
      setDiscovering('done');
    }, 1800);
  };

  return (
    <section className="screen active" data-screen-label="03 Comida">
      <div className="screen-head">
        <div className="eyebrow">Pilar 02 · Combustível</div>
        <h1 className="h1" style={{ marginTop: 8 }}>Sua mesa<em>.</em></h1>
      </div>

      {/* macros + água (água is tappable) */}
      <div className="stat-grid mb-24">
        <div className="stat">
          <div className="label">Kcal</div>
          <div className="v">{totalKcal}</div>
          <div className="bar mt-12" style={{ "--w": `${Math.min((totalKcal / 2150) * 100, 100)}%` }} />
          <div className="delta neutral mono" style={{ marginTop: 6 }}>/ 2.150 meta</div>
        </div>
        <div className="stat">
          <div className="label">Proteína</div>
          <div className="v">{totalProtein}<small>g</small></div>
          <div className="bar mt-12" style={{ "--w": `${Math.min((totalProtein / 140) * 100, 100)}%`, "--c": "var(--leaf)" }} />
          <div className="delta neutral mono" style={{ marginTop: 6 }}>/ 140g</div>
        </div>
        <div className="stat" style={{ cursor: 'pointer' }} onClick={addWater}>
          <div className="label">Água <span style={{ fontSize: 9, color: 'var(--muted)', fontFamily: 'var(--mono)' }}>toque +200ml</span></div>
          <div className="v">{(waterMl / 1000).toFixed(1)}<small>L</small></div>
          <div className="bar mt-12" style={{ "--w": `${Math.min((waterMl / 2000) * 100, 100)}%`, "--c": "var(--violet)" }} />
          <div className={`delta mono ${waterMl < 2000 ? 'warn' : 'neutral'}`} style={{ marginTop: 6 }}>
            {waterMl >= 2000 ? '✓ meta' : `▼ ${((2000 - waterMl) / 1000).toFixed(1)}L`}
          </div>
        </div>
      </div>

      {/* segmented control */}
      <div style={{ display: "inline-flex", background: "var(--surface)", borderRadius: 12, padding: 4, marginBottom: 18, border: "1px solid var(--hairline)" }}>
        {[["today","Hoje"],["week","Semana"],["month","Mês"],["receitas","Receitas"]].map(([k, l]) => (
          <button key={k} onClick={() => setView(k)} style={{
            padding: "8px 18px", border: "none", background: view === k ? "var(--surface-3)" : "transparent",
            color: view === k ? "var(--ink)" : "var(--ink-soft)",
            fontFamily: "inherit", fontSize: 13, fontWeight: 500, borderRadius: 9, cursor: "pointer",
            letterSpacing: "-0.01em",
            boxShadow: view === k ? "0 1px 2px rgba(0,0,0,0.3)" : "none",
          }}>{l}</button>
        ))}
      </div>

      {view === "today" && (
        <>
          {/* Maestro card — state-aware */}
          <button className="card glass mb-24" style={{ width: "100%", textAlign: "left", fontFamily: "inherit", color: "var(--ink)", padding: 16, display: "flex", gap: 12, alignItems: "center", cursor: "pointer", borderColor: mc.border }}
                  onClick={() => openMaestro({ from: "comida" })}>
            <span className="orb sm" />
            <div style={{ flex: 1 }}>
              <div className="tiny mono" style={{ color: 'var(--plasma)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 3 }}>{mc.label}</div>
              <div style={{ fontSize: 13.5, color: 'var(--ink)', letterSpacing: '-0.01em' }}>{mc.text}</div>
            </div>
            <Ic.ArrowR width="14" height="14" style={{ color: 'var(--muted)' }} />
          </button>

          {/* Meals list */}
          <div className="row-between mb-12">
            <div className="label">Refeições · {doneCount}/{meals.length}</div>
            <button className="tiny" style={{ color: 'var(--plasma)', background: 'none', border: 'none', fontFamily: 'inherit', cursor: 'pointer', fontWeight: 500 }} onClick={() => openMaestro({ from: "comida-edit" })}>editar →</button>
          </div>

          <div className="card mb-24" style={{ padding: "4px 18px" }}>
            {meals.map(m => (
              <div key={m.id}>
                <div className={`meal ${m.done ? "done" : ""}`} onClick={() => toggleMeal(m.id)}>
                  <div className="meal-time">{m.time}</div>
                  <div style={{ flex: 1 }}>
                    <div className="meal-name">{m.name}{m.next && !m.done ? " · próximo" : ""}</div>
                    <div className="meal-dish">{m.dish}</div>
                    <div className="meal-kcal">{m.kcal} kcal · {m.protein}g prot{m.done ? " · ✓" : ""}</div>
                    {ctxMap[m.id] && (
                      <div style={{ fontSize: 11, color: 'var(--leaf)', marginTop: 3, letterSpacing: '-0.005em', opacity: 0.82 }}>
                        ↳ {ctxMap[m.id]}
                      </div>
                    )}
                  </div>
                  <button className="meal-check" onClick={(e) => { e.stopPropagation(); toggleMeal(m.id); }} aria-label="check">
                    {m.done && <Ic.Check width="14" height="14" />}
                  </button>
                </div>

                {/* Meal feedback */}
                {m.done && (
                  <div style={{ paddingLeft: 50, paddingBottom: 10, marginTop: -4, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'inherit', letterSpacing: '-0.01em' }}>curtiu?</span>
                    <button onClick={(e) => { e.stopPropagation(); handleMealFeedback(m.id, 'liked'); }}
                            style={{ width: 26, height: 26, borderRadius: 7, border: `1px solid ${mealFeedback[m.id] === 'liked' ? 'var(--leaf)' : 'var(--hairline)'}`, background: mealFeedback[m.id] === 'liked' ? 'rgba(74,222,128,0.12)' : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Ic.ThumbUp width="11" height="11" style={{ color: mealFeedback[m.id] === 'liked' ? 'var(--leaf)' : 'var(--muted)' }} />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); handleMealFeedback(m.id, 'disliked'); }}
                            style={{ width: 26, height: 26, borderRadius: 7, border: `1px solid ${mealFeedback[m.id] === 'disliked' ? 'var(--plasma)' : 'var(--hairline)'}`, background: mealFeedback[m.id] === 'disliked' ? 'rgba(255,59,87,0.1)' : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Ic.ThumbDown width="11" height="11" style={{ color: mealFeedback[m.id] === 'disliked' ? 'var(--plasma)' : 'var(--muted)' }} />
                    </button>
                  </div>
                )}

                {/* Comi diferente trigger */}
                {!m.done && comiDifId !== m.id && (
                  <div style={{ paddingLeft: 50, paddingBottom: 10, marginTop: -6 }}>
                    <button onClick={(e) => { e.stopPropagation(); openComiDif(m.id); }}
                            style={{ fontSize: 11, color: 'var(--muted)', background: 'none', border: 'none', fontFamily: 'inherit', cursor: 'pointer', letterSpacing: '-0.01em', padding: 0 }}>
                      + comi diferente
                    </button>
                  </div>
                )}

                {/* Comi diferente inline form */}
                {comiDifId === m.id && (
                  <div style={{ background: 'var(--surface)', borderRadius: 10, padding: 14, margin: '0 0 12px 0', border: '1px solid var(--hairline)' }}>
                    <div className="tiny mono" style={{ color: 'var(--muted)', marginBottom: 8, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Comi diferente</div>
                    <textarea
                      placeholder="O que você comeu? ex: pizza, churrasco, açaí…"
                      value={comiText}
                      onChange={e => setComiText(e.target.value)}
                      rows={2}
                      style={{ width: '100%', background: 'var(--surface-2)', border: '1px solid var(--hairline)', borderRadius: 8, padding: '10px 12px', color: 'var(--ink)', fontFamily: 'inherit', fontSize: 13, resize: 'none', letterSpacing: '-0.01em', boxSizing: 'border-box' }}
                    />
                    <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      {photoState === null && (
                        <button onClick={handlePhotoProcess}
                                style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '7px 12px', background: 'var(--surface-2)', border: '1px solid var(--hairline)', borderRadius: 8, color: 'var(--ink-soft)', fontFamily: 'inherit', fontSize: 12, cursor: 'pointer', letterSpacing: '-0.01em' }}>
                          <Ic.Camera width="13" height="13" /> foto → kcal
                        </button>
                      )}
                      {photoState === 'processing' && (
                        <span style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'inherit', letterSpacing: '-0.01em' }}>Processando foto…</span>
                      )}
                      {photoState === 'done' && (
                        <span style={{ fontSize: 12, color: 'var(--leaf)', fontFamily: 'inherit', letterSpacing: '-0.01em', fontWeight: 500 }}>~{photoKcal} kcal detectado</span>
                      )}
                      <div style={{ flex: 1 }} />
                      <button onClick={() => setComiDifId(null)}
                              style={{ padding: '7px 10px', background: 'none', border: 'none', color: 'var(--muted)', fontFamily: 'inherit', fontSize: 12, cursor: 'pointer' }}>
                        cancelar
                      </button>
                      <button onClick={handleComiDifSave}
                              style={{ padding: '7px 14px', background: 'var(--plasma)', border: 'none', borderRadius: 8, color: '#fff', fontFamily: 'inherit', fontSize: 12, fontWeight: 600, cursor: 'pointer', letterSpacing: '-0.01em' }}>
                        salvar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Supplements timing pills */}
          <div className="row-between mb-12">
            <div className="label">Suplementos</div>
            <button className="tiny" onClick={() => showToast("Ver protocolo completo em Saúde →")}
                    style={{ color: 'var(--muted)', background: 'none', border: 'none', fontFamily: 'inherit', cursor: 'pointer', fontSize: 11 }}>
              ver protocolo
            </button>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 28 }}>
            {supps.map((s, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'var(--surface)', border: `1px solid ${s.color}40`, borderRadius: 99, fontSize: 12, letterSpacing: '-0.01em' }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: s.color, flexShrink: 0 }} />
                <span style={{ color: 'var(--ink)', fontWeight: 500 }}>{s.name}</span>
                <span style={{ color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: 11 }}>· {s.time}</span>
              </div>
            ))}
          </div>

          {/* Recipe Engine */}
          <div style={{ borderTop: '1px solid var(--hairline)', paddingTop: 22, marginBottom: 14 }}>
            <div className="row-between mb-4">
              <div>
                <div className="label">Motor de Receitas</div>
                <div className="tiny mono" style={{ color: 'var(--muted)', marginTop: 3 }}>Avalie · descubra novas com base no seu gosto</div>
              </div>
            </div>
          </div>

          <div className="card mb-16" style={{ padding: "4px 18px" }}>
            {likedRecipes.map((r, i) => (
              <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 0', borderBottom: i < likedRecipes.length - 1 ? '1px solid var(--hairline)' : 'none' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--ink)', letterSpacing: '-0.01em' }}>{r.name}</div>
                  <div className="tiny mono" style={{ marginTop: 3, color: 'var(--muted)' }}>{r.kcal} kcal · {r.tags.join(' · ')}</div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => handleLike(r.id, r.liked === true ? null : true)}
                          style={{ width: 30, height: 30, borderRadius: 8, border: `1px solid ${r.liked === true ? 'var(--leaf)' : 'var(--hairline)'}`, background: r.liked === true ? 'rgba(74,222,128,0.12)' : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Ic.ThumbUp width="13" height="13" style={{ color: r.liked === true ? 'var(--leaf)' : 'var(--muted)' }} />
                  </button>
                  <button onClick={() => handleLike(r.id, r.liked === false ? null : false)}
                          style={{ width: 30, height: 30, borderRadius: 8, border: `1px solid ${r.liked === false ? 'var(--plasma)' : 'var(--hairline)'}`, background: r.liked === false ? 'rgba(255,59,87,0.1)' : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Ic.ThumbDown width="13" height="13" style={{ color: r.liked === false ? 'var(--plasma)' : 'var(--muted)' }} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {discovering === false && (
            <button className="btn ghost mb-24" onClick={handleDiscover}>
              <Ic.Sparkles width="15" height="15" /> Descobrir receitas novas
            </button>
          )}

          {discovering === 'loading' && (
            <div style={{ textAlign: 'center', padding: '18px 0', marginBottom: 24 }}>
              <div className="tiny mono" style={{ color: 'var(--muted)', letterSpacing: '0.1em' }}>Analisando seu gosto…</div>
            </div>
          )}

          {discovering === 'done' && (
            <>
              <div className="label mb-12">Recomendadas para você</div>
              {discoveredRecipes.map(r => (
                <div key={r.id} className="card mb-12" style={{ padding: 16 }}>
                  <div className="row-between mb-6">
                    <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--ink)', letterSpacing: '-0.01em', paddingRight: 12 }}>{r.name}</div>
                    <span style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--leaf)', fontWeight: 600, whiteSpace: 'nowrap' }}>{r.match}% match</span>
                  </div>
                  <div className="tiny mono" style={{ color: 'var(--muted)', marginBottom: 12 }}>{r.kcal} kcal · {r.tags.join(' · ')}</div>
                  <button style={{ padding: '7px 14px', background: 'none', border: '1px solid var(--hairline)', borderRadius: 8, color: 'var(--ink-soft)', fontFamily: 'inherit', fontSize: 12, cursor: 'pointer', letterSpacing: '-0.01em' }}
                          onClick={() => showToast("Receita adicionada ao plano →")}>
                    + plano da semana
                  </button>
                </div>
              ))}
              <button className="btn ghost mb-24" onClick={handleDiscover}>
                <Ic.Refresh width="14" height="14" /> Gerar mais
              </button>
            </>
          )}

          {/* basket CTA */}
          <button className="card glass" style={{ width: "100%", textAlign: "left", fontFamily: "inherit", color: "var(--ink)", display: "flex", alignItems: "center", gap: 14, padding: 16, cursor: "pointer" }}
                  onClick={() => setCartOpen(true)}>
            <div className="icon-circle plasma"><Ic.Cart width="18" height="18" /></div>
            <div style={{ flex: 1 }}>
              <h4 style={{ fontSize: 14.5, fontWeight: 600, letterSpacing: '-0.015em' }}>Lista da semana pronta</h4>
              <p className="tiny mono">23 itens · R$ 287 · entrega amanhã</p>
            </div>
            <span style={{ color: 'var(--plasma)', fontSize: 13, fontWeight: 500 }}>iFood →</span>
          </button>
        </>
      )}

      {view === "week" && (
        <>
          <div className="label mb-12">Semana 11–17 · novembro</div>
          <div className="card mb-24" style={{ padding: 0, overflow: 'hidden' }}>
            {WEEK.map((w, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "60px 1fr auto", gap: 12, padding: "16px 18px", borderBottom: i < 6 ? "1px solid var(--hairline)" : "none", alignItems: "center" }}>
                <div>
                  <div className="mono" style={{ fontSize: 11, color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{w.day}</div>
                  <div className="mono" style={{ fontSize: 22, color: 'var(--ink)', fontWeight: 500, letterSpacing: '-0.04em' }}>{w.date}</div>
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--ink)', letterSpacing: '-0.01em' }}>{w.focus}</div>
                  <div className="tiny mono" style={{ marginTop: 2 }}>{w.kcal} kcal · 5 refeições</div>
                </div>
                <Ic.ArrowR width="14" height="14" style={{ color: 'var(--muted)' }} />
              </div>
            ))}
          </div>
          <button className="btn ghost" onClick={() => setCartOpen(true)}>
            <Ic.Cart width="16" height="16" /> Lista agregada da semana · R$ 287
          </button>
        </>
      )}

      {view === "receitas" && (
        <>
          <div style={{ marginBottom: 20 }}>
            <div className="label">Motor de Receitas</div>
            <div className="tiny mono" style={{ color: 'var(--muted)', marginTop: 4 }}>Avalie receitas · gere novas baseadas no seu gosto</div>
          </div>

          {/* Liked / rated recipes */}
          <div className="label mb-12">Suas avaliações</div>
          <div className="card mb-20" style={{ padding: "4px 18px" }}>
            {likedRecipes.map((r, i) => (
              <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 0', borderBottom: i < likedRecipes.length - 1 ? '1px solid var(--hairline)' : 'none' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--ink)', letterSpacing: '-0.01em' }}>{r.name}</div>
                  <div className="tiny mono" style={{ marginTop: 3, color: 'var(--muted)' }}>{r.kcal} kcal · {r.tags.join(' · ')}</div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => handleLike(r.id, r.liked === true ? null : true)}
                          style={{ width: 32, height: 32, borderRadius: 9, border: `1px solid ${r.liked === true ? 'var(--leaf)' : 'var(--hairline)'}`, background: r.liked === true ? 'rgba(74,222,128,0.12)' : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Ic.ThumbUp width="14" height="14" style={{ color: r.liked === true ? 'var(--leaf)' : 'var(--muted)' }} />
                  </button>
                  <button onClick={() => handleLike(r.id, r.liked === false ? null : false)}
                          style={{ width: 32, height: 32, borderRadius: 9, border: `1px solid ${r.liked === false ? 'var(--plasma)' : 'var(--hairline)'}`, background: r.liked === false ? 'rgba(255,59,87,0.1)' : 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Ic.ThumbDown width="14" height="14" style={{ color: r.liked === false ? 'var(--plasma)' : 'var(--muted)' }} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Discover CTA */}
          {discovering === false && (
            <button className="btn plasma mb-24" onClick={handleDiscover}>
              <Ic.Sparkles width="16" height="16" /> Descobrir receitas novas
            </button>
          )}

          {discovering === 'loading' && (
            <div className="card glass mb-24" style={{ padding: 24, textAlign: 'center' }}>
              <span className="orb sm" style={{ margin: '0 auto 12px' }} />
              <div className="tiny mono" style={{ color: 'var(--muted)', letterSpacing: '0.1em' }}>Analisando suas preferências…</div>
            </div>
          )}

          {discovering === 'done' && (
            <>
              <div className="label mb-12">Recomendadas para você</div>
              {discoveredRecipes.map(r => (
                <div key={r.id} className="card mb-12" style={{ padding: 18 }}>
                  <div className="row-between mb-6">
                    <div style={{ fontSize: 14.5, fontWeight: 600, color: 'var(--ink)', letterSpacing: '-0.015em', paddingRight: 12 }}>{r.name}</div>
                    <span style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--leaf)', fontWeight: 600, whiteSpace: 'nowrap' }}>{r.match}% match</span>
                  </div>
                  <div className="tiny mono" style={{ color: 'var(--muted)', marginBottom: 14 }}>{r.kcal} kcal · {r.tags.join(' · ')}</div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button style={{ flex: 1, padding: '8px 14px', background: 'none', border: '1px solid var(--hairline)', borderRadius: 8, color: 'var(--ink-soft)', fontFamily: 'inherit', fontSize: 12, cursor: 'pointer', letterSpacing: '-0.01em' }}
                            onClick={() => showToast("Receita adicionada ao plano →")}>
                      + plano da semana
                    </button>
                    <button style={{ padding: '8px 14px', background: 'none', border: '1px solid var(--hairline)', borderRadius: 8, color: 'var(--ink-soft)', fontFamily: 'inherit', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}
                            onClick={() => handleLike(r.id, r.liked === true ? null : true)}>
                      <Ic.ThumbUp width="12" height="12" style={{ color: r.liked === true ? 'var(--leaf)' : 'var(--muted)' }} />
                    </button>
                  </div>
                </div>
              ))}
              <button className="btn ghost mb-24" onClick={handleDiscover}>
                <Ic.Refresh width="14" height="14" /> Gerar mais
              </button>
            </>
          )}
        </>
      )}

      {view === "month" && (
        <>
          <div className="label mb-12">Novembro · temas semanais</div>
          {[
            { week: "Sem 1", theme: "Anti-inflamatório", desc: "Salmão · cúrcuma · folhas verdes", current: true },
            { week: "Sem 2", theme: "Volume + força", desc: "Frango · arroz · ovos" },
            { week: "Sem 3", theme: "Recuperação", desc: "Peixes · castanhas · vegetais" },
            { week: "Sem 4", theme: "Definição", desc: "Magras · vegetais · menos carbo" },
          ].map((m, i) => (
            <div key={i} className="card mb-12" style={{ padding: 18 }}>
              <div className="row-between mb-8">
                <div className="label">{m.week}</div>
                {m.current && <span className="tag"><span className="dot"></span>atual</span>}
              </div>
              <div className="h2" style={{ fontSize: 18, marginBottom: 4 }}>{m.theme}</div>
              <p className="tiny mono">{m.desc}</p>
            </div>
          ))}
        </>
      )}
    </section>
  );
}

window.ScreenComida = ScreenComida;
