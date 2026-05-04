// ── SAÚDE ──────────────────────────────────────────────
const { useState: useSS, useEffect: useES } = React;

function ScreenSaude() {
  const { tab, branch, examsLoaded, setExamsLoaded, setBookingOpen, setCheckinOpen, openMaestro, showToast, tweaks } = useApp();
  const [uploading, setUploading] = useSS(false);
  const [ocrLines, setOcrLines] = useSS([]);
  const isBad = tweaks.dataState === "badday";
  const isDay1 = tweaks.dataState === "day1";

  useES(() => {
    if (!isDay1) setExamsLoaded(true);
  }, [isDay1]);

  const startUpload = () => {
    setUploading(true);
    setOcrLines([]);
    INITIAL_EXAMS_OCR.forEach((line, i) => {
      setTimeout(() => setOcrLines(arr => [...arr, line]), 350 + i * 220);
    });
    setTimeout(() => { setUploading(false); setExamsLoaded(true); showToast("Exames lidos · 2 sinais de atenção"); }, 350 + INITIAL_EXAMS_OCR.length * 220 + 400);
  };

  if (tab !== "saude") return null;

  return (
    <section className="screen active" data-screen-label="Saude">
      <div className="screen-head">
        <div className="eyebrow">Pilar 01 — Diagnóstico</div>
        <h1 className="h1" style={{ marginTop: 8 }}>Saúde<em>.</em></h1>
      </div>

      <button className="daycard feature" style={{ marginBottom: 22, width: "100%", textAlign: "left", border: "none", fontFamily: "inherit" }} onClick={() => setCheckinOpen(true)}>
        <div className="daycard-row">
          <div>
            <div className="label" style={{ marginBottom: 6 }}>Check-in diário</div>
            <h3 className="h2">Como você está se sentindo hoje?</h3>
            <p style={{ marginTop: 6 }}>Conversa por vídeo de 90s. Adapta sua dieta e treino em tempo real.</p>
          </div>
          <div className="icon-circle"><Ic.Video width="20" height="20" /></div>
        </div>
      </button>

      <div className="label mb-12">Sinais vitais</div>
      <div className="metric-grid">
        <div className="metric">
          <div className="label">BPM repouso</div>
          <div className="v">{branch.vitals.bpm || "—"}<small>bpm</small></div>
          <div className={`delta ${isBad ? "warn" : ""}`}>{isBad ? "▲ 8 vs média" : "▼ 3 em relação ao mês"}</div>
        </div>
        <div className="metric">
          <div className="label">Sono médio</div>
          <div className="v">{branch.vitals.sleep || "—"}</div>
          <div className={`delta ${isBad ? "warn" : ""}`}>{isBad ? "▼ 2h12 vs ideal" : "▲ 18min"}</div>
        </div>
        <div className="metric">
          <div className="label">Peso</div>
          <div className="v">{branch.vitals.weight || "—"}<small>kg</small></div>
          <div className="delta">▼ 1,2kg em 30 dias</div>
        </div>
        <div className="metric">
          <div className="label">Pressão</div>
          <div className="v">12<small>/8</small></div>
          <div className="delta">estável</div>
        </div>
      </div>

      {/* Exam upload zone */}
      {!examsLoaded && !uploading && (
        <button onClick={startUpload} className="upload-zone" style={{ width: "100%", fontFamily: "inherit" }}>
          <Ic.Camera width="32" height="32" style={{ color: "var(--vital)" }} />
          <h4>Solte seus exames aqui</h4>
          <p className="tiny">PDF, foto ou print. Maestro lê em segundos.</p>
        </button>
      )}

      {uploading && (
        <div className="upload-zone uploading" style={{ textAlign: "left", padding: "20px 22px" }}>
          <div className="row-between mb-12">
            <div className="eyebrow">Lendo exames</div>
            <div className="typing"><span /><span /><span /></div>
          </div>
          {ocrLines.map((l, i) => (
            <div key={i} className="ocr-line" style={{ animationDelay: `${i * 0.05}s` }}>
              <span className="name">{l.name}</span>
              <span><span className={`val ${l.status}`}>{l.val}</span><small style={{ color: "var(--muted)", fontSize: 11, marginLeft: 4 }}>{l.unit}</small><span className="ref">({l.ref})</span></span>
            </div>
          ))}
        </div>
      )}

      {examsLoaded && !uploading && (
        <>
          <div className="row-between mt-32 mb-16">
            <div className="label">Exames recentes</div>
            <span className="tiny">2 sinais</span>
          </div>
          {INITIAL_EXAMS_OCR.slice(0, 5).map((e, i) => (
            <div key={e.id} className="exam">
              <div>
                <h4><span className={`dot ${e.status === "warn" ? "flag" : "ok"}`} />{e.name}</h4>
                <div className="tiny">{e.val} {e.unit} · ref {e.ref}</div>
              </div>
              <button className={`btn-mini ${e.status === "warn" ? "warm" : ""}`} onClick={() => e.status === "warn" ? setBookingOpen({ eyebrow: e.name, title: `${e.name} fora do ideal` }) : showToast("Em dia")}>
                {e.status === "warn" ? "tratar" : "ver"}
              </button>
            </div>
          ))}
        </>
      )}

      <div className="row-between mt-32 mb-16">
        <div className="label">Exames sugeridos</div>
        <span className="tiny">3 pendentes</span>
      </div>
      {[
        { name: "Hemograma completo", sub: "Última vez: há 8 meses · Recomendado a cada 6", dot: "late" },
        { name: "Vitamina D — refazer", sub: "Sugerido pelo Maestro · valor abaixo do ideal", dot: "due" },
        { name: "Perfil lipídico", sub: "Última vez: há 14 meses · acompanhar dieta", dot: "due" },
      ].map((e, i) => (
        <div key={i} className="exam">
          <div>
            <h4><span className={`dot ${e.dot}`} />{e.name}</h4>
            <div className="tiny">{e.sub}</div>
          </div>
          <button className="btn-mini" onClick={() => setBookingOpen({ eyebrow: "Exames", title: `Agendar ${e.name}` })}>agendar</button>
        </div>
      ))}

      <button className="cta-banner dark mt-32" onClick={() => setBookingOpen({ eyebrow: "Especialistas", title: "Turbinar com consulta médica" })}>
        <Ic.Heart width="28" height="28" />
        <div>
          <h4>Turbinar com consulta médica</h4>
          <p>Cardiologia · Endocrinologia · Nutrologia · cobertura Bradesco</p>
        </div>
        <div className="arrow"><Ic.Arrow width="14" height="14" /></div>
      </button>
    </section>
  );
}

Object.assign(window, { ScreenSaude });
