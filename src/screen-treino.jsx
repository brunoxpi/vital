// ── TREINO ─ Maestro só sugere, usuário decide ─────────
const { useState: useST, useEffect: useET } = React;

const STD_EXERCISES = [
  { name: "Supino reto · halteres", sets: 4, reps: 10, rest: 90, kg: "22kg" },
  { name: "Inclinado · barra", sets: 3, reps: 8, rest: 90, kg: "40kg" },
  { name: "Crucifixo · cabos", sets: 3, reps: 12, rest: 60, kg: "12kg" },
  { name: "Tríceps testa", sets: 3, reps: 10, rest: 60, kg: "18kg" },
  { name: "Tríceps corda", sets: 3, reps: 12, rest: 45, kg: "22kg" },
];
const LITE_EXERCISES = [
  { name: "Supino reto · halteres", sets: 3, reps: 10, rest: 90, kg: "18kg" },
  { name: "Inclinado · barra", sets: 2, reps: 8, rest: 90, kg: "32kg" },
  { name: "Crucifixo · cabos", sets: 2, reps: 12, rest: 60, kg: "10kg" },
  { name: "Tríceps testa", sets: 2, reps: 10, rest: 60, kg: "14kg" },
  { name: "Tríceps corda", sets: 2, reps: 12, rest: 45, kg: "18kg" },
];

function ScreenTreino() {
  const { tab, showToast, openMaestro, tweaks } = useApp();
  const [active, setActive] = useST(false);
  const [exIdx, setExIdx] = useST(0);
  const [setIdx, setSetIdx] = useST(0);
  const [resting, setResting] = useST(false);
  const [restSec, setRestSec] = useST(60);
  const [doneSets, setDoneSets] = useST({});
  const [applied, setApplied] = useST(false);
  const [dismissed, setDismissed] = useST(false);

  const isBad = tweaks.dataState === "badday";
  const showSuggestion = isBad && !applied && !dismissed;
  const exercises = applied ? LITE_EXERCISES : STD_EXERCISES;

  useET(() => {
    if (!resting) return;
    if (restSec <= 0) { setResting(false); setRestSec(exercises[exIdx]?.rest || 60); return; }
    const id = setTimeout(() => setRestSec(s => s - 1), 100);
    return () => clearTimeout(id);
  }, [resting, restSec]);

  const completeSet = () => {
    const ex = exercises[exIdx];
    setDoneSets(d => ({ ...d, [`${exIdx}-${setIdx}`]: true }));
    if (setIdx + 1 < ex.sets) { setSetIdx(setIdx + 1); setResting(true); setRestSec(ex.rest); }
    else if (exIdx + 1 < exercises.length) { setExIdx(exIdx + 1); setSetIdx(0); setResting(true); setRestSec(exercises[exIdx + 1].rest); }
    else { setActive(false); showToast("Treino completo"); }
  };

  if (tab !== "treino") return null;

  if (active) {
    const ex = exercises[exIdx];
    const totalSets = exercises.reduce((a, e) => a + e.sets, 0);
    const completed = Object.keys(doneSets).length;
    return (
      <section className="screen active workout-active" data-screen-label="Treino-Active">
        <div className="row-between" style={{ marginBottom: 32 }}>
          <button className="btn-mini" onClick={() => setActive(false)}><Ic.X width="14" height="14" /></button>
          <div className="tiny">{completed}/{totalSets} séries</div>
        </div>
        <div className="eyebrow" style={{ marginBottom: 8 }}>Exercício {exIdx + 1} de {exercises.length}</div>
        <h1 className="h1" style={{ fontSize: 36, marginBottom: 30, color: "#fff" }}>{ex.name}</h1>

        {resting ? (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <div className="eyebrow" style={{ marginBottom: 14 }}>Descanso</div>
            <div className="fr" style={{ fontSize: 96, lineHeight: 1, color: "#fff", fontFeatureSettings: "'tnum'" }}>
              0:{String(restSec).padStart(2, "0")}
            </div>
            <p className="body" style={{ marginTop: 18 }}>Próximo: {setIdx === 0 ? "primeiro set" : `set ${setIdx + 1}`}.</p>
            <button className="btn ghost" style={{ width: "auto", marginTop: 24 }} onClick={() => { setResting(false); setRestSec(ex.rest); }}>pular descanso</button>
          </div>
        ) : (
          <>
            <div className="set-card">
              <div className="set-row">
                <div className="label">Série {setIdx + 1} de {ex.sets}</div>
                <div className="tiny">Carga {ex.kg}</div>
              </div>
              <div className="set-target">
                <span>{ex.reps}</span>
                <small>{typeof ex.reps === "number" ? "repetições" : "tempo"}</small>
              </div>
              <button className="btn warm" onClick={completeSet}>marcar série · {ex.kg}</button>
            </div>
            <div className="set-list">
              {Array.from({ length: ex.sets }).map((_, i) => (
                <div key={i} className={`set-pill ${doneSets[`${exIdx}-${i}`] ? "done" : i === setIdx ? "now" : ""}`}>
                  {doneSets[`${exIdx}-${i}`] ? "✓" : i + 1}
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    );
  }

  return (
    <section className="screen active" data-screen-label="Treino">
      <div className="screen-head">
        <div className="eyebrow">Pilar 03 — Movimento</div>
        <h1 className="h1" style={{ marginTop: 8 }}>Hoje, <em>peito.</em></h1>
      </div>

      {/* Maestro sugestão — usuário decide */}
      {showSuggestion && (
        <div className="cta-banner dark" style={{ marginBottom: 14, alignItems: "flex-start" }}>
          <div className="maestro-av" style={{ width: 32, height: 32, flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div className="label" style={{ color: "rgba(255,255,255,0.55)", marginBottom: 6 }}>● Sugestão do Maestro</div>
            <h4>Você dormiu 5h08.</h4>
            <p style={{ marginBottom: 10 }}>Posso reduzir 20% das cargas e tirar 1 série. Você decide.</p>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn-mini warm" onClick={() => { setApplied(true); showToast("Versão leve aplicada"); }}>aplicar versão leve</button>
              <button className="btn-mini" onClick={() => setDismissed(true)} style={{ background: "rgba(255,255,255,0.08)", color: "#fff", borderColor: "rgba(255,255,255,0.15)" }}>manter original</button>
            </div>
          </div>
        </div>
      )}

      {applied && (
        <div className="row-between mb-16" style={{ background: "var(--bg-2)", padding: "10px 14px", borderRadius: 10 }}>
          <span className="tiny">● versão leve aplicada</span>
          <button className="fb-detail-link" onClick={() => setApplied(false)}>desfazer</button>
        </div>
      )}

      <div className="metric-grid" style={{ marginBottom: 22 }}>
        <div className="metric"><div className="label">Esta semana</div><div className="v">3<small>/4</small></div><div className="delta">treinos feitos</div></div>
        <div className="metric"><div className="label">Volume</div><div className="v">12,4<small>k</small></div><div className="delta">▲ 8%</div></div>
        <div className="metric"><div className="label">VO2 máx</div><div className="v">42<small>ml/kg</small></div><div className="delta">acima da média</div></div>
        <div className="metric"><div className="label">Recuperação</div><div className="v">{isBad ? "62" : "84"}<small>%</small></div><div className={`delta ${isBad ? "warn" : ""}`}>{isBad ? "▼ sono curto" : "boa"}</div></div>
      </div>

      <button className="daycard feature" style={{ width: "100%", textAlign: "left", fontFamily: "inherit", marginBottom: 22 }} onClick={() => setActive(true)}>
        <div className="label" style={{ marginBottom: 6 }}>Treino de hoje</div>
        <h3 className="h2 fr" style={{ color: "#fff" }}>Peito + Tríceps{applied ? <em style={{ marginLeft: 8 }}> · leve</em> : null}</h3>
        <p style={{ marginTop: 8 }}>{exercises.length} exercícios · ~{applied ? 36 : 50} min · Hipertrofia · semana 3</p>
        <div style={{ marginTop: 16 }}>
          <span className="btn warm" style={{ width: "auto", padding: "10px 20px", display: "inline-flex", gap: 8 }}>
            <Ic.Play width="12" height="12" /> iniciar agora
          </span>
        </div>
      </button>

      <div className="label mb-12">Exercícios</div>
      {exercises.map((e, i) => (
        <div key={i} className="exercise">
          <div className="ex-num">{String(i + 1).padStart(2, "0")}</div>
          <div className="ex-body">
            <div className="ex-name">{e.name}</div>
            <div className="ex-meta">{e.sets} × {e.reps} {typeof e.reps === "number" ? "reps" : ""} · descanso {e.rest}s · {e.kg}</div>
          </div>
        </div>
      ))}

      <div className="row-between mt-32 mb-12">
        <div className="label">Próximos treinos</div>
        <span className="tiny">semana 3 de 8</span>
      </div>
      {[
        { day: "AMA", name: "Costas + Bíceps", sub: "5 ex · ~55 min" },
        { day: "QUA", name: "Pernas completo", sub: "6 ex · ~60 min" },
        { day: "SEX", name: "Ombro + Core", sub: "5 ex · ~45 min" },
      ].map((p, i) => (
        <div key={i} className="exercise">
          <div className="ex-num" style={{ background: "transparent", border: "1px solid var(--line)", color: "var(--ink-soft)", fontSize: 10 }}>{p.day}</div>
          <div className="ex-body">
            <div className="ex-name">{p.name}</div>
            <div className="ex-meta">{p.sub}</div>
          </div>
        </div>
      ))}

      <button className="cta-banner mt-32" style={{ width: "100%", fontFamily: "inherit" }} onClick={() => openMaestro({ from: "treino" })}>
        <div className="maestro-av" style={{ width: 32, height: 32 }} />
        <div>
          <h4>Pedir opinião ao Maestro</h4>
          <p>Ele sugere, você decide · nunca mexe sem permissão</p>
        </div>
        <div className="arrow"><Ic.Arrow width="14" height="14" /></div>
      </button>
    </section>
  );
}

Object.assign(window, { ScreenTreino });
