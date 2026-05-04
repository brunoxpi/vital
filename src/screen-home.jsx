// ── HOME ───────────────────────────────────────────────
const { useState: useSH, useEffect: useEH } = React;

function ScreenHome() {
  const { tab, branch, profile, setTab, setCheckinOpen, setBookingOpen, openMaestro, tweaks } = useApp();
  if (tab !== "home") return null;

  const hour = new Date().getHours();
  const period = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  const days = ["DOM","SEG","TER","QUA","QUI","SEX","SÁB"];
  const months = ["JAN","FEV","MAR","ABR","MAI","JUN","JUL","AGO","SET","OUT","NOV","DEZ"];
  const d = new Date();
  const dateLabel = `${days[d.getDay()]} • ${String(d.getDate()).padStart(2,"0")} ${months[d.getMonth()]}`;

  const isBad = tweaks.dataState === "badday";
  const isDay1 = tweaks.dataState === "day1";

  return (
    <section className="screen active" data-screen-label="Home">
      <div className="greeting">
        <div className="meta">
          <span className="eyebrow">{dateLabel}</span>
          <div className="avatar" onClick={() => openMaestro({ from: "home" })}>{profile.initial}</div>
        </div>
        <h1 className="h1">{period},<br /><em>{profile.name}.</em></h1>
        {isBad && <div className="tag warm" style={{ marginTop: 14 }}>● dia ajustado · sono curto</div>}
        {isDay1 && <div className="tag" style={{ marginTop: 14 }}>● bem-vindo · vamos montar tudo</div>}
      </div>

      {!isDay1 && (
        <div className="pillars">
          <div className="pillar" onClick={() => setTab("saude")}>
            <div className="pillar-label">Saúde</div>
            <div className="pillar-value">{branch.pillars.saude}<sup>%</sup></div>
            <div className="pillar-bar" style={{ "--w": `${branch.pillars.saude}%`, "--c": "var(--leaf)" }} />
          </div>
          <div className="pillar" onClick={() => setTab("comida")}>
            <div className="pillar-label">Comida</div>
            <div className="pillar-value">{branch.mealsDone}<sup>/5</sup></div>
            <div className="pillar-bar" style={{ "--w": `${branch.pillars.comida}%`, "--c": "var(--vital)" }} />
          </div>
          <div className="pillar" onClick={() => setTab("treino")}>
            <div className="pillar-label">Treino</div>
            <div className="pillar-value">{branch.pillars.treino}<sup>%</sup></div>
            <div className="pillar-bar" style={{ "--w": `${branch.pillars.treino}%`, "--c": "var(--gold)" }} />
          </div>
        </div>
      )}

      {isDay1 && (
        <div className="daycard feature" style={{ marginTop: 16 }}>
          <div className="label" style={{ marginBottom: 6 }}>Comece aqui</div>
          <h3 className="h2 fr">Solte seus exames. <em>Eu monto o resto.</em></h3>
          <p style={{ marginTop: 6 }}>4 minutos com o Maestro e seu app chega cheio de sentido.</p>
          <button className="btn warm" style={{ marginTop: 14, width: "auto" }} onClick={() => { setTab("saude"); }}>começar onboarding</button>
        </div>
      )}

      <div className="label mb-12" style={{ marginTop: 4 }}>Hoje</div>

      <button className="daycard" onClick={() => setTab("comida")} style={{ width: "100%", textAlign: "left", border: "1px solid var(--line)", background: "var(--surface-2)", fontFamily: "inherit" }}>
        <div className="daycard-row">
          <div>
            <div className="label" style={{ marginBottom: 6 }}>Próxima refeição</div>
            <span className="when">12:30 <small>em 2h</small></span>
            <h3>Frango grelhado, arroz integral e brócolis</h3>
            <p>520 kcal · 42g proteína · serve com limão</p>
            <div style={{ marginTop: 10 }}><span className="tag">● alta proteína</span></div>
          </div>
          <div className="icon-circle"><Ic.Clock width="18" height="18" /></div>
        </div>
      </button>

      <button className="daycard feature" onClick={() => setTab("treino")} style={{ width: "100%", textAlign: "left", border: "none", fontFamily: "inherit" }}>
        <div className="daycard-row">
          <div>
            <div className="label" style={{ marginBottom: 6 }}>Treino programado</div>
            <span className="when">18:00 <small>em 7h</small></span>
            <h3 className="h2">{isBad ? "Core leve · ajustado" : "Peito + Tríceps"}</h3>
            <p>{isBad ? "30 min · ajustado pro sono curto" : "5 exercícios · 50 min estimados"}</p>
            <div style={{ marginTop: 12 }}><span className="tag dark">{isBad ? "Recovery · automático" : "Hipertrofia · semana 3 de 8"}</span></div>
          </div>
          <div className="icon-circle"><Ic.Dumb width="18" height="18" /></div>
        </div>
      </button>

      <div className="daycard">
        <div className="daycard-row" style={{ alignItems: "center" }}>
          <div style={{ flex: 1 }}>
            <div className="label" style={{ marginBottom: 8 }}>Sinais do corpo</div>
            <div style={{ display: "flex", gap: 18, alignItems: "baseline" }}>
              <div>
                <div className="fr" style={{ fontSize: 24, letterSpacing: "-0.02em" }}>{branch.vitals.bpm || "—"}<small style={{ fontSize: 11, color: "var(--muted)", marginLeft: 2, fontFamily: "JetBrains Mono" }}>bpm</small></div>
                <div className="tiny" style={{ marginTop: 2 }}>repouso</div>
              </div>
              <div>
                <div className="fr" style={{ fontSize: 24, letterSpacing: "-0.02em" }}>{branch.vitals.sleep || "—"}</div>
                <div className="tiny" style={{ marginTop: 2 }}>sono</div>
              </div>
              <div>
                <div className="fr" style={{ fontSize: 24, letterSpacing: "-0.02em" }}>{branch.vitals.steps.toLocaleString("pt-BR")}</div>
                <div className="tiny" style={{ marginTop: 2 }}>passos</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button className="cta-banner" onClick={() => setBookingOpen({ eyebrow: "Telemedicina", title: "Falar com um médico em até 5 min" })}>
        <Ic.Doc width="28" height="28" />
        <div>
          <h4>Falar com um médico agora</h4>
          <p>Atendimento em até 5 min · sua dieta e exames anexados</p>
        </div>
        <div className="arrow"><Ic.Arrow width="14" height="14" /></div>
      </button>

      <button className="daycard" style={{ width: "100%", textAlign: "left", fontFamily: "inherit" }} onClick={() => setCheckinOpen(true)}>
        <div className="daycard-row">
          <div>
            <div className="label" style={{ marginBottom: 6 }}>Check-in diário</div>
            <h3>Como você está se sentindo hoje?</h3>
            <p>90 segundos. Adapta o resto do dia em tempo real.</p>
          </div>
          <div className="icon-circle"><Ic.Mic width="18" height="18" /></div>
        </div>
      </button>

      {!isDay1 && (
        <div className="insight">
          <blockquote>
            {isBad ? <>Você dormiu menos hoje. Reduzi treino e ajustei almoço pra <em>menos inflamatório</em>. Volte amanhã.</> : <>Seu colesterol caiu <em>9%</em> nos últimos 3 meses. A nova rotina de café da manhã está funcionando.</>}
          </blockquote>
          <cite>{isBad ? "Maestro · ajuste do dia" : "Insight da semana · gerado pelo Maestro"}</cite>
        </div>
      )}
    </section>
  );
}

Object.assign(window, { ScreenHome });
