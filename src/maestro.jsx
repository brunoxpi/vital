// ── Maestro: floating button + chat sheet ─────────────
const { useState: useStateMM, useEffect: useEffectMM, useRef: useRefMM } = React;

// Topographic pattern — DS signature texture, clipped to circle
function MaestroTopo() {
  return (
    <svg viewBox="0 0 58 58" fill="none" aria-hidden="true" style={{
      position: "absolute", inset: 0, width: "100%", height: "100%",
      pointerEvents: "none", clipPath: "circle(50% at 50% 50%)"
    }}>
      <g stroke="rgba(255,255,255,0.13)" strokeWidth="0.85">
        <path d="M-4 10 Q 15 6 29 11 T 62 10"/>
        <path d="M-4 22 Q 14 18 29 23 T 62 22"/>
        <path d="M-4 34 Q 16 30 29 35 T 62 34"/>
        <path d="M-4 46 Q 17 42 29 47 T 62 46"/>
      </g>
      <path d="M-4 28 Q 15 24 29 29 T 62 28" stroke="rgba(255,195,90,0.13)" strokeWidth="0.85" fill="none"/>
    </svg>
  );
}

// Quietly-proactive: surfaces 1 nudge per tab
function MaestroFAB() {
  const { tab, openMaestro, tone, tweaks, maestroOpen } = useApp();
  const [nudgeKey, setNudgeKey] = useStateMM(tab);
  const [nudgeVisible, setNudgeVisible] = useStateMM(true);

  useEffectMM(() => {
    setNudgeKey(tab);
    setNudgeVisible(true);
  }, [tab]);

  if (maestroOpen) return null;

  const text = tone.quiet[tab] || tone.quiet.home;
  return (
    <>
      {tweaks.showQuietNudge && nudgeVisible && (
        <div className="maestro-quiet" key={nudgeKey} onClick={() => openMaestro({ from: tab, prompt: text })}>
          <b>{tone.name}: </b>{text}
        </div>
      )}
      <button className={`maestro-fab ${tweaks.showQuietNudge && nudgeVisible ? "has-suggestion" : ""}`}
              onClick={() => openMaestro({ from: tab })}
              aria-label="Abrir Maestro">
        <MaestroTopo />
        <span className="pulse" />
        <span className="dot-suggestion" style={{ display: tweaks.showQuietNudge && nudgeVisible ? "block" : "none" }} />
        <Ic.Brain width="22" height="22" />
      </button>
    </>
  );
}

// Chat sheet
function MaestroSheet() {
  const { maestroOpen, closeMaestro, maestroContext, tone, tweaks, setTab, setBookingOpen, setCartOpen, showToast, profile } = useApp();
  const [messages, setMessages] = useStateMM([]);
  const [draft, setDraft] = useStateMM("");
  const [typing, setTyping] = useStateMM(false);
  const bodyRef = useRefMM(null);

  // seed greeting
  useEffectMM(() => {
    if (!maestroOpen) return;
    const ctx = maestroContext || {};
    const seed = [{ role: "asst", text: tone.greet, editorial: true }];
    if (ctx.from === "saude") seed.push({ role: "asst", text: "Sua vit. D está em 22 ng/mL. Reservei 14h terça com o Dr. Felipe (endócrino) — coberto pelo Bradesco.", actions: [{ label: "Confirmar 14h terça", warm: true, do: () => { setBookingOpen({ eyebrow: "Endocrinologia", title: "Dr. Felipe Lima · terça 14h" }); closeMaestro(); } }, { label: "Ver outros horários", do: () => { setBookingOpen({ eyebrow: "Endocrinologia", title: "Especialistas para vit. D" }); closeMaestro(); } }] });
    else if (ctx.from === "comida") seed.push({ role: "asst", text: "Carrinho da semana montado: 23 itens, R$ 287. Confirma e mando pro iFood?", actions: [{ label: "Confirmar carrinho", warm: true, do: () => { setCartOpen(true); closeMaestro(); } }] });
    else if (ctx.from === "treino") seed.push({ role: "asst", text: "Você dormiu 5h08. <em>Sugestão:</em> reduzir 20% da carga e tirar a última série. Você decide se aplica antes do treino.", actions: [{ label: "Ver sugestão na ficha", do: () => { setTab("treino"); closeMaestro(); } }, { label: "Manter plano original", do: () => closeMaestro() }] });
    else if (ctx.from === "loja") seed.push({ role: "asst", text: "Whey isolado caiu 23% essa semana — R$ 169 contra R$ 219 da média. É o segundo melhor preço dos últimos 60 dias. Compra pra você?", actions: [{ label: "Comprar agora", warm: true, do: () => { showToast("Whey adicionado ao carrinho"); closeMaestro(); } }, { label: "Esperar mais 7 dias", do: () => { showToast("Watcher mantido ativo"); closeMaestro(); } }] });
    else seed.push({ role: "asst", text: "Hoje você tem 3 ações pendentes que me deixaram montar.", actions: [{ label: "Ver minhas 3 ações", warm: true, do: () => { setMessages(m => [...m, { role: "user", text: "Mostra." }]); replyWith([{ text: "Uma · agendar endócrino (vit. D baixa).", actions: [{ label: "Agendar 14h terça", warm: true, do: () => { setTab("saude"); setBookingOpen({ eyebrow: "Endocrinologia", title: "Dr. Felipe Lima · terça 14h" }); closeMaestro(); } }] }, { text: "Duas · confirmar carrinho semanal (R$ 287, 23 itens).", actions: [{ label: "Abrir carrinho", do: () => { setTab("comida"); setCartOpen(true); closeMaestro(); } }] }, { text: "Três · whey caiu 23% — comprar antes da alta?", actions: [{ label: "Ver na loja", do: () => { setTab("loja"); closeMaestro(); } }] }]); } }] });
    setMessages(seed);
  }, [maestroOpen, maestroContext]);

  useEffectMM(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, typing]);

  const replyWith = (chunks) => {
    setTyping(true);
    let i = 0;
    const tick = () => {
      if (i >= chunks.length) { setTyping(false); return; }
      setTimeout(() => {
        setMessages(m => [...m, { role: "asst", ...chunks[i] }]);
        i++;
        tick();
      }, 700);
    };
    tick();
  };

  const send = (txt) => {
    if (!txt.trim()) return;
    setMessages(m => [...m, { role: "user", text: txt }]);
    setDraft("");
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      const lower = txt.toLowerCase();
      let reply;
      if (lower.includes("treino") || lower.includes("acad")) {
        reply = { text: "Hoje é peito + tríceps, 50min. Eu não mexo no seu treino — só sugiro. Quer abrir a ficha?", actions: [{ label: "Abrir ficha de treino", warm: true, do: () => { setTab("treino"); closeMaestro(); } }] };
      } else if (lower.includes("comida") || lower.includes("dieta") || lower.includes("comer")) {
        reply = { text: "Almoço 12:30: frango, arroz integral, brócolis. 520 kcal, 42g proteína. Posso trocar?", actions: [{ label: "Está ótimo", do: () => closeMaestro() }, { label: "Trocar por algo mais leve", do: () => showToast("Almoço substituído") }] };
      } else if (lower.includes("exam") || lower.includes("saude") || lower.includes("saúde")) {
        reply = { text: "Vit. D em 22 (ideal >30). Triglicérides em 162 (ideal <150). Recomendo endócrino — tem horário terça 14h coberto.", actions: [{ label: "Agendar terça 14h", warm: true, do: () => { setBookingOpen({ eyebrow: "Endocrinologia", title: "Dr. Felipe Lima · terça 14h" }); closeMaestro(); } }] };
      } else if (lower.includes("preço") || lower.includes("preco") || lower.includes("whey") || lower.includes("compr")) {
        reply = { text: "Watcher tá ativo em 2 itens. Whey: R$ 169 (bom). Creatina: R$ 89 (bom). Halteres: estável. Quer ativar em mais algum?", actions: [{ label: "Ver loja", do: () => { setTab("loja"); closeMaestro(); } }] };
      } else {
        reply = { text: "Anotado. Posso te mostrar agora um resumo do dia ou agendar algo concreto?", actions: [{ label: "Resumo do dia", warm: true, do: () => replyWith([{ text: "Sono 7h12 · BPM 64 · 6.234 passos. Almoço em 2h. Treino às 18h. Vit. D pendente.", editorial: true }]) }] };
      }
      setMessages(m => [...m, { role: "asst", ...reply }]);
    }, 900);
  };

  const suggestions = [
    "Como tá meu dia?",
    "Posso pular o treino?",
    "Tá no preço bom?",
    "Compartilha exames com o médico",
  ];

  if (!maestroOpen) return null;

  return (
    <>
      <div className="sheet-backdrop" onClick={closeMaestro} />
      <div className="sheet" style={{ height: "85%" }}>
        <div className="sheet-handle" />
        <div className="sheet-head" style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div className="maestro-av"><Ic.Brain width="18" height="18" /></div>
          <div style={{ flex: 1 }}>
            <div className="eyebrow" style={{ marginBottom: 2 }}>Maestro · {tone.name}</div>
            <div className="fr" style={{ fontSize: 18, letterSpacing: "-0.01em" }}>{profile.name}, te observando.</div>
          </div>
          <button className="btn-mini" onClick={closeMaestro} style={{ padding: "6px 10px" }}><Ic.X width="14" height="14" /></button>
        </div>
        <div className="sheet-body" ref={bodyRef}>
          {messages.map((m, i) => (
            <div key={i} className={`msg ${m.role === "user" ? "user" : ""}`}>
              {m.role !== "user" && <div className="maestro-av sm"><Ic.Brain width="13" height="13" /></div>}
              <div>
                <div className={`msg-bubble ${m.editorial ? "editorial" : ""}`} dangerouslySetInnerHTML={{ __html: m.text.replace(/\*([^*]+)\*/g, "<em>$1</em>") }} />
                {m.actions && <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 6 }}>
                  {m.actions.map((a, j) => (
                    <button key={j} className={`msg-action ${a.warm ? "warm" : "ghost"}`} onClick={a.do}>{a.label}</button>
                  ))}
                </div>}
              </div>
            </div>
          ))}
          {typing && <div className="msg"><div className="maestro-av sm" /><div className="msg-bubble"><div className="typing"><span /><span /><span /></div></div></div>}
        </div>
        <div className="sheet-foot">
          <div className="suggest-row">
            {suggestions.map((s, i) => <button key={i} className="suggest-chip" onClick={() => send(s)}>{s}</button>)}
          </div>
          <div className="composer">
            <input placeholder="Pergunta qualquer coisa…" value={draft}
                   onChange={e => setDraft(e.target.value)}
                   onKeyDown={e => e.key === "Enter" && send(draft)} />
            <button className="send" disabled={!draft.trim()} onClick={() => send(draft)}>
              <Ic.Send width="14" height="14" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

Object.assign(window, { MaestroFAB, MaestroSheet });
