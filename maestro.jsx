// ── MAESTRO chat sheet + sub-sheets ─────────────────────
const { useState: useSM, useEffect: useEM, useRef: useRM } = React;

function MaestroSheet() {
  const { maestroOpen, closeMaestro, maestroSeed, tone, tweaks, brief, profile, setTab, setBookingOpen, setBoostOpen, setCartOpen, setCheckinOpen, showToast } = useApp();
  const [messages, setMessages] = useSM([]);
  const [draft, setDraft] = useSM("");
  const [typing, setTyping] = useSM(false);
  const bodyRef = useRM(null);

  const toneColor = tweaks?.tone === 'buddy' ? 'var(--violet)' : tweaks?.tone === 'doctor' ? 'var(--leaf)' : 'var(--plasma)';

  useEM(() => {
    if (!maestroOpen) return;
    const ctx = maestroSeed || {};
    const seed = [{ role: "asst", text: tone.greeting, editorial: true }];
    if (ctx.from === "comida") seed.push({ role: "asst", text: "Carrinho da semana montado: 23 itens, R$ 287. Confirma e mando pro iFood?", actions: [{ label: "Confirmar carrinho", warm: true, do: () => { setCartOpen(true); closeMaestro(); } }] });
    else if (ctx.from === "comida-edit") seed.push({ role: "asst", text: "Posso trocar refeições individuais ou replanejar o dia todo. O que prefere?", actions: [{ label: "Trocar refeição", warm: true, do: () => { showToast("Selecione a refeição"); closeMaestro(); } }, { label: "Replanejar dia", do: () => { showToast("Plano alimentar atualizado"); closeMaestro(); } }] });
    else if (ctx.from === "saude" || ctx.from === "saude-exames" || ctx.from === "saude-corpo") seed.push({ role: "asst", text: "Vit. D em 22 ng/mL — abaixo do ideal. O <em>Boost</em> conecta você a um especialista com protocolo completo em minutos.", actions: [{ label: "Ver Boost", warm: true, do: () => { setBoostOpen(true); closeMaestro(); } }, { label: "Entender mais", do: () => replyWith([{ text: "Vitamina D baixa prejudica imunidade, sono, absorção de cálcio e performance. O Boost inclui consulta + protocolo de reposição personalizado." }]) }] });
    else if (ctx.from === "treino") seed.push({ role: "asst", text: "Sono 5h08. <em>Sugestão:</em> −20% carga, sem última série. Você decide.", actions: [{ label: "Aplicar", warm: true, do: () => { showToast("Treino ajustado"); closeMaestro(); } }, { label: "Manter original", do: () => closeMaestro() }] });
    else if (ctx.from === "treino-ativo") seed.push({ role: "asst", text: "Qual exercício tá difícil? Posso adaptar a carga ou encerrar o treino aqui — já foi muito bom.", actions: [{ label: "Reduzir carga −20%", warm: true, do: () => { showToast("Carga ajustada para o restante"); closeMaestro(); } }, { label: "Encerrar agora", do: () => { showToast("Treino finalizado · bom trabalho"); closeMaestro(); } }] });
    else if (ctx.from === "treino-edit") seed.push({ role: "asst", text: "Posso substituir exercícios, ajustar volume ou trocar a ordem. O que quer mudar?", actions: [{ label: "Substituir exercício", warm: true, do: () => { showToast("Modo de edição em breve"); closeMaestro(); } }, { label: "Ajustar volume", do: () => { showToast("Volume ajustado"); closeMaestro(); } }] });
    else if (ctx.from === "loja") seed.push({ role: "asst", text: "Whey caiu <em>−23%</em> · R$ 169 vs R$ 219 média. Adiciono à sua lista?", actions: [{ label: "Adicionar à lista", warm: true, do: () => { showToast("Adicionado à lista da semana"); closeMaestro(); } }, { label: "+7 dias", do: () => { showToast("Watcher mantido"); closeMaestro(); } }] });
    else if (ctx.from === "boost") seed.push({ role: "asst", text: "O Boost conecta você a um especialista em menos de 24h. Consulta + protocolo personalizado, pagamento único.", actions: [{ label: "Quero o Boost · R$ 297", warm: true, do: () => { setBoostOpen(true); closeMaestro(); } }] });
    else {
      seed.push({ role: "asst", text: `${profile.name}, tenho <em>3 prioridades</em> pra você hoje.` });
      seed.push({ role: "asst", text: "🩺 <strong>Vit. D baixa</strong> — 22 ng/mL. Especialista pode corrigir isso em 30 dias.", actions: [{ label: "Ver Boost", warm: true, do: () => { setTab("saude"); setBoostOpen(true); closeMaestro(); } }] });
      seed.push({ role: "asst", text: "🛒 <strong>Carrinho pronto</strong> — 23 itens · R$ 287 · entrega amanhã.", actions: [{ label: "Confirmar", warm: true, do: () => { setTab("comida"); setCartOpen(true); closeMaestro(); } }] });
      seed.push({ role: "asst", text: "📉 <strong>Whey −23%</strong> — R$ 169 agora, segundo menor preço em 60 dias.", actions: [{ label: "Ver na loja", do: () => { setTab("loja"); closeMaestro(); } }] });
    }
    setMessages(seed);
  }, [maestroOpen, maestroSeed]);

  useEM(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, typing]);

  const replyWith = (chunks) => {
    setTyping(true);
    let i = 0;
    const tick = () => {
      if (i >= chunks.length) { setTyping(false); return; }
      setTimeout(() => { setMessages(m => [...m, { role: "asst", ...chunks[i] }]); i++; tick(); }, 600);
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
        reply = { text: "Hoje é peito + tríceps, 50min. Abro a ficha?", actions: [{ label: "Ficha de treino", warm: true, do: () => { setTab("treino"); closeMaestro(); } }] };
      } else if (lower.includes("comida") || lower.includes("dieta") || lower.includes("comer")) {
        reply = { text: "Almoço 12:30: frango, arroz, brócolis. <em>520 kcal · 42g prot</em>. Trocar?", actions: [{ label: "Tá ótimo", do: () => closeMaestro() }, { label: "Algo mais leve", do: () => showToast("Almoço substituído") }] };
      } else if (lower.includes("exam") || lower.includes("saude") || lower.includes("saúde") || lower.includes("médico") || lower.includes("boost")) {
        reply = { text: "Vit. D 22 · Triglicérides 162. O Boost conecta você a um especialista com protocolo completo.", actions: [{ label: "Ver Boost", warm: true, do: () => { setBoostOpen(true); closeMaestro(); } }] };
      } else if (lower.includes("preço") || lower.includes("whey") || lower.includes("compr")) {
        reply = { text: "Watcher ativo em 2. Whey: <em>R$ 169</em>. Creatina: R$ 89. Quer mais?", actions: [{ label: "Loja", do: () => { setTab("loja"); closeMaestro(); } }] };
      } else if (lower.includes("pular")) {
        reply = { text: "Pode pular. Recovery hoje virou prioridade. Volto amanhã com plano novo.", actions: [{ label: "Marcar como descanso", warm: true, do: () => { showToast("Dia de descanso ativado"); closeMaestro(); } }] };
      } else {
        reply = { text: "Anotado. Posso resumir o dia ou agendar algo concreto?", actions: [{ label: "Resumo do dia", warm: true, do: () => replyWith([{ text: "Sono 7h12 · BPM 64 · 6.234 passos. Almoço em 2h. Treino 18h. Vit. D pendente.", editorial: true }]) }] };
      }
      setMessages(m => [...m, { role: "asst", ...reply }]);
    }, 800);
  };

  const suggestions = ["Como tá meu dia?", "Posso pular o treino?", "Whey tá no preço?", "Ver Boost"];

  const handleBriefingAction = (a) => {
    if (!a.go || a.go === 'maestro') return;
    if (a.go.startsWith('tab:')) { setTab(a.go.split(':')[1]); closeMaestro(); return; }
    if (a.go === 'accept') { showToast('Ajuste aceito · plano atualizado'); closeMaestro(); return; }
    if (a.go === 'keep')   { showToast('Plano original mantido'); closeMaestro(); return; }
    closeMaestro();
  };

  if (!maestroOpen) return null;

  return (
    <>
      <div className="sheet-backdrop" onClick={closeMaestro} />
      <div className="sheet" style={{ height: "85%" }}>
        <div className="sheet-handle" />
        <div className="sheet-head" style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span className="orb" style={{ boxShadow: `0 0 20px -4px ${toneColor}88` }} />
          <div style={{ flex: 1 }}>
            <div className="eyebrow" style={{ marginBottom: 2, color: toneColor }}>{tone.name} · online</div>
            <div className="h3">{profile.name}, te observando</div>
          </div>
          <button className="btn-mini" onClick={closeMaestro} style={{ padding: "8px 10px" }}><Ic.X width="14" height="14" /></button>
        </div>
        <div className="sheet-body" ref={bodyRef}>
          {/* Briefing card — pinned at top when enabled */}
          {tweaks?.showBriefing && brief && (
            <div className="card glass" style={{ marginBottom: 16, padding: 16, borderColor: `${toneColor}33` }}>
              <div className="tiny mono" style={{ color: toneColor, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>Briefing diário</div>
              <div style={{ fontSize: 13.5, lineHeight: 1.55, color: 'var(--ink)', marginBottom: 12 }} dangerouslySetInnerHTML={{ __html: brief.headline }} />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {brief.actions.map((a, i) => (
                  <button key={i} className={`msg-action ${a.primary ? 'warm' : 'ghost'}`} onClick={() => handleBriefingAction(a)}>{a.label}</button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`msg ${m.role === "user" ? "user" : ""}`}>
              {m.role !== "user" && <span className="orb sm" />}
              <div>
                <div className={`msg-bubble ${m.editorial ? "editorial" : ""}`} dangerouslySetInnerHTML={{ __html: m.text }} />
                {m.actions && <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
                  {m.actions.map((a, j) => (
                    <button key={j} className={`msg-action ${a.warm ? "warm" : "ghost"}`} onClick={a.do}>{a.label}</button>
                  ))}
                </div>}
              </div>
            </div>
          ))}
          {typing && <div className="msg"><span className="orb sm" /><div className="msg-bubble"><div className="typing"><span /><span /><span /></div></div></div>}
        </div>
        <div className="sheet-foot">
          {/* Mood / energy strip */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 4px 2px', justifyContent: 'center' }}>
            <span className="tiny mono" style={{ color: 'var(--muted)', letterSpacing: '0.06em', marginRight: 6 }}>energia</span>
            {[['😴','1','Energia 1/5 — exausto hoje'],['😐','2','Energia 2/5 — cansado'],['🙂','3','Energia 3/5 — ok'],['😊','4','Energia 4/5 — bem'],['💪','5','Energia 5/5 — ótimo!']].map(([emoji, lvl, msg]) => (
              <button key={lvl} onClick={() => send(msg)}
                      style={{ fontSize: 18, padding: '3px 7px', background: 'none', border: 'none', cursor: 'pointer', borderRadius: 8, lineHeight: 1, opacity: 0.85 }}>
                {emoji}
              </button>
            ))}
          </div>
          <div className="suggest-row">
            {suggestions.map((s, i) => <button key={i} className="suggest-chip" onClick={() => send(s)}>{s}</button>)}
          </div>
          <div className="composer">
            <input placeholder="Pergunta qualquer coisa…" value={draft}
                   onChange={e => setDraft(e.target.value)}
                   onKeyDown={e => e.key === "Enter" && send(draft)} />
            <button className="mic-btn" aria-label="check-in 90s" onClick={() => { closeMaestro(); setCheckinOpen(true); }}>
              <Ic.Mic width="14" height="14" />
            </button>
            <button className="send" disabled={!draft.trim()} onClick={() => send(draft)}>
              <Ic.Send width="14" height="14" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// ── Boost Sheet — pré-qualificação + pagamento + agenda ──
function BoostSheet() {
  const { boostOpen, setBoostOpen, showToast } = useApp();
  const [step, setStep] = useSM(1);
  const [goal, setGoal] = useSM(null);
  const [approach, setApproach] = useSM(null);
  const [slot, setSlot] = useSM(null);

  useEM(() => {
    if (!boostOpen) { setStep(1); setGoal(null); setApproach(null); setSlot(null); }
  }, [boostOpen]);

  if (!boostOpen) return null;

  const goals = [
    { id: "peso", label: "Perda de peso · definição" },
    { id: "performance", label: "Performance atlética" },
    { id: "longevidade", label: "Longevidade · anti-aging" },
    { id: "saude", label: "Saúde geral · qualidade de vida" },
  ];

  const approaches = [
    { id: "glp1", label: "GLP-1 · peptídeos", sub: "Farmacológico · prescrição médica" },
    { id: "natural", label: "Suplementação natural", sub: "Vitaminas · adaptógenos · proteínas" },
    { id: "esteroides", label: "Esteroides anabolizantes", sub: "Uso supervisionado · prescrição" },
    { id: "aberto", label: "Aberto à orientação médica", sub: "Sem preferência — quero a melhor opção" },
  ];

  const calSlots = [
    { date: "Amanhã", time: "14:00", spec: "Nutrologia · Performance" },
    { date: "Amanhã", time: "17:30", spec: "Endocrinologia · Longevidade" },
    { date: "Quinta", time: "10:00", spec: "Nutrologia · GLP-1" },
    { date: "Sexta", time: "15:00", spec: "Medicina esportiva" },
  ];

  const titles = { 1: "Qual é seu objetivo?", 2: "Abordagem preferida?", 3: "Revisar · R$ 297", 4: slot ? "Consulta agendada." : "Escolha um horário." };

  return (
    <Sheet open={boostOpen} onClose={() => setBoostOpen(false)} eyebrow="Boost · Vital" title={titles[step]}>
      <div className="sheet-body">

        {/* Step 1 — Objetivo */}
        {step === 1 && (
          <>
            <p className="body mb-20" style={{ color: 'var(--ink-soft)' }}>O Maestro usa isso para selecionar o especialista mais adequado para você.</p>
            <div className="action-list">
              {goals.map(g => (
                <button key={g.id} className="action-item" onClick={() => setGoal(g.id)}
                        style={{ borderColor: goal === g.id ? 'var(--plasma)' : undefined, borderWidth: goal === g.id ? 1.5 : 1 }}>
                  <div className="icon-circle plasma"><Ic.Target width="18" height="18" /></div>
                  <div style={{ flex: 1 }}><h5>{g.label}</h5></div>
                  {goal === g.id && <Ic.Check width="14" height="14" style={{ color: 'var(--plasma)' }} />}
                </button>
              ))}
            </div>
            <button className="btn plasma mt-24" disabled={!goal} onClick={() => setStep(2)}>
              Continuar <Ic.ArrowR width="14" height="14" />
            </button>
          </>
        )}

        {/* Step 2 — Abordagem */}
        {step === 2 && (
          <>
            <p className="body mb-20" style={{ color: 'var(--ink-soft)' }}>Informação médica confidencial. Sem julgamento — ajuda o especialista a preparar o protocolo.</p>
            <div className="action-list">
              {approaches.map(a => (
                <button key={a.id} className="action-item" onClick={() => setApproach(a.id)}
                        style={{ borderColor: approach === a.id ? 'var(--plasma)' : undefined, borderWidth: approach === a.id ? 1.5 : 1 }}>
                  <div style={{ flex: 1 }}>
                    <h5>{a.label}</h5>
                    <div className="tiny mono">{a.sub}</div>
                  </div>
                  {approach === a.id && <Ic.Check width="14" height="14" style={{ color: 'var(--plasma)' }} />}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 24 }}>
              <button className="btn ghost" style={{ flex: '0 0 auto', padding: '14px 18px' }} onClick={() => setStep(1)}>Voltar</button>
              <button className="btn plasma" style={{ flex: 1 }} disabled={!approach} onClick={() => setStep(3)}>
                Continuar <Ic.ArrowR width="14" height="14" />
              </button>
            </div>
          </>
        )}

        {/* Step 3 — Resumo + pagamento */}
        {step === 3 && (
          <>
            <div className="card feature mb-20" style={{ padding: 20 }}>
              <div className="eyebrow mb-16" style={{ color: 'var(--golden)' }}>Seu perfil Boost</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <div className="tiny mono" style={{ color: 'var(--muted)', marginBottom: 3 }}>OBJETIVO</div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{goals.find(g => g.id === goal)?.label}</div>
                </div>
                <div>
                  <div className="tiny mono" style={{ color: 'var(--muted)', marginBottom: 3 }}>ABORDAGEM</div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{approaches.find(a => a.id === approach)?.label}</div>
                </div>
              </div>
              <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--hairline)', fontSize: 13, color: 'var(--ink-soft)', lineHeight: 1.5 }}>
                Inclui: consulta médica completa · análise dos seus exames · protocolo personalizado · acompanhamento 30 dias.
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: 'var(--surface)', borderRadius: 12, border: '1px solid var(--hairline)', marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>Boost · consulta médica</div>
                <div className="tiny mono" style={{ marginTop: 2 }}>Pagamento único · sem recorrência</div>
              </div>
              <div className="mono" style={{ fontWeight: 700, fontSize: 20, color: 'var(--golden)' }}>R$ 297</div>
            </div>
            <button className="btn plasma" onClick={() => setStep(4)}>
              Pagar com cartão · R$ 297 <Ic.ArrowR width="14" height="14" />
            </button>
            <div className="tiny mono" style={{ textAlign: 'center', marginTop: 12, color: 'var(--muted)' }}>Processado via Stripe · pagamento seguro</div>
            <button className="btn ghost mt-12" onClick={() => setStep(2)}>Voltar</button>
          </>
        )}

        {/* Step 4 — Pós-pagamento: agenda */}
        {step === 4 && !slot && (
          <>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div className="orb lg" style={{ margin: '0 auto 16px', display: 'grid', placeItems: 'center' }}>
                <Ic.Check width="24" height="24" style={{ color: '#fff' }} />
              </div>
              <div className="h3 mb-4">Pagamento confirmado.</div>
              <div className="tiny mono" style={{ color: 'var(--muted)' }}>Selecione seu horário com o especialista</div>
            </div>
            <div className="label mb-12">Horários disponíveis</div>
            <div className="action-list">
              {calSlots.map((s, i) => (
                <button key={i} className="action-item" onClick={() => setSlot(s)}>
                  <div className="icon-circle plasma"><Ic.Calendar width="18" height="18" /></div>
                  <div style={{ flex: 1 }}>
                    <h5>{s.date} · {s.time}</h5>
                    <div className="tiny mono">{s.spec}</div>
                  </div>
                  <Ic.ArrowR width="14" height="14" style={{ color: 'var(--muted)' }} />
                </button>
              ))}
            </div>
          </>
        )}

        {step === 4 && slot && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div className="orb lg" style={{ margin: '0 auto 18px', display: 'grid', placeItems: 'center' }}>
              <Ic.Check width="28" height="28" style={{ color: '#fff' }} />
            </div>
            <div className="h2 mb-8">Agendado<span style={{ color: 'var(--plasma)' }}>.</span></div>
            <p className="body mb-4">{slot.date} · {slot.time}</p>
            <p className="tiny mono mb-4" style={{ color: 'var(--ink-soft)' }}>{slot.spec}</p>
            <p className="tiny mono mb-24" style={{ color: 'var(--muted)' }}>Confirmação enviada por e-mail</p>
            <button className="btn plasma" onClick={() => { setBoostOpen(false); showToast("Boost agendado · e-mail enviado"); }}>
              Feito
            </button>
          </div>
        )}

      </div>
    </Sheet>
  );
}

// ── Check-in 90s ────────────
function CheckinSheet() {
  const { checkinOpen, setCheckinOpen, openMaestro, showToast } = useApp();
  const [stage, setStage] = useSM("intro");
  const [secs, setSecs] = useSM(0);

  useEM(() => {
    if (stage !== "recording") return;
    const id = setInterval(() => setSecs(s => {
      if (s >= 90) { setStage("done"); clearInterval(id); return 90; }
      return s + 1;
    }), 100);
    return () => clearInterval(id);
  }, [stage]);

  useEM(() => {
    if (!checkinOpen) { setStage("intro"); setSecs(0); }
  }, [checkinOpen]);

  return (
    <Sheet open={checkinOpen} onClose={() => setCheckinOpen(false)} eyebrow="Check-in · 90s" title={stage === "done" ? "Recebido." : "Como você tá?"}>
      <div className="sheet-body">
        {stage === "intro" && <>
          <p className="body mb-24">Como dormiu, como tá o corpo, o que comeu. O Maestro adapta seu dia em tempo real.</p>
          <div className="action-list">
            <button className="action-item" onClick={() => setStage("recording")}>
              <div className="icon-circle plasma"><Ic.Mic width="18" height="18" /></div>
              <div><h5>Áudio · 90s</h5><div className="tiny mono">Maestro transcreve</div></div>
              <Ic.ArrowR width="14" height="14" className="arrow-mini" />
            </button>
            <button className="action-item" onClick={() => setStage("recording")}>
              <div className="icon-circle violet"><Ic.Video width="18" height="18" /></div>
              <div><h5>Vídeo · 90s</h5><div className="tiny mono">Lê linguagem corporal</div></div>
              <Ic.ArrowR width="14" height="14" className="arrow-mini" />
            </button>
            <button className="action-item" onClick={() => setStage("recording")}>
              <div className="icon-circle"><Ic.Send width="18" height="18" /></div>
              <div><h5>Escrever</h5><div className="tiny mono">Pulo rápido</div></div>
              <Ic.ArrowR width="14" height="14" className="arrow-mini" />
            </button>
          </div>
        </>}
        {stage === "recording" && <div style={{ textAlign: "center", padding: "20px 0 30px" }}>
          <div className="orb lg" style={{ margin: "0 auto 24px", width: 120, height: 120 }} />
          <div style={{ fontFamily: "JetBrains Mono", fontSize: 56, letterSpacing: "-0.04em", lineHeight: 1, color: 'var(--ink)' }}>
            0:{String(Math.floor(secs / 10) * 10).padStart(2, "0")}
          </div>
          <div className="tiny mono mt-12">{secs >= 90 ? "Processando…" : "Estou ouvindo"}</div>
          <button className="btn ghost mt-24" style={{ width: "auto" }} onClick={() => setStage("done")}>parar</button>
        </div>}
        {stage === "done" && <>
          <div className="msg">
            <span className="orb sm" />
            <div className="msg-bubble editorial" dangerouslySetInnerHTML={{ __html: "Você dormiu mal e tá com lombar tensa. Ajustei treino pra <em>core leve</em> e troquei almoço por anti-inflamatório." }} />
          </div>
          <div className="action-list mt-16">
            <button className="action-item" onClick={() => { setCheckinOpen(false); showToast("Plano atualizado"); }}>
              <div className="icon-circle plasma"><Ic.Check width="16" height="16" /></div>
              <div><h5>Aceitar mudanças</h5><div className="tiny mono">aplica em treino + dieta</div></div>
            </button>
            <button className="action-item" onClick={() => setCheckinOpen(false)}>
              <div className="icon-circle"><Ic.Refresh width="16" height="16" /></div>
              <div><h5>Manter original</h5></div>
            </button>
          </div>
        </>}
      </div>
    </Sheet>
  );
}

// ── Booking — exames e consultas gerais ────
function BookingSheet() {
  const { bookingOpen, setBookingOpen, showToast } = useApp();
  const [stage, setStage] = useSM("pick");
  const [picked, setPicked] = useSM(null);

  useEM(() => { if (!bookingOpen) { setStage("pick"); setPicked(null); } }, [bookingOpen]);

  if (!bookingOpen) return null;

  const slots = [
    { time: "Amanhã · 09:30", spec: "Endocrinologia" },
    { time: "Terça · 14:00", spec: "Nutrologia" },
    { time: "Quarta · 11:00", spec: "Clínica geral" },
    { time: "Quinta · 16:30", spec: "Medicina esportiva" },
  ];

  return (
    <Sheet open={!!bookingOpen} onClose={() => setBookingOpen(null)}
           eyebrow={bookingOpen.eyebrow || "Agendar"} title={bookingOpen.title || "Horários disponíveis"}>
      <div className="sheet-body">
        {stage === "pick" && <>
          <p className="body mb-16" style={{ color: 'var(--ink-soft)' }}>O especialista será confirmado após o agendamento.</p>
          <div className="action-list">
            {slots.map((s, i) => (
              <button key={i} className="action-item" onClick={() => { setPicked(s); setStage("confirm"); }}>
                <div className="icon-circle plasma"><Ic.Calendar width="18" height="18" /></div>
                <div style={{ flex: 1 }}>
                  <h5>{s.time}</h5>
                  <div className="tiny mono">{s.spec}</div>
                </div>
                <Ic.ArrowR width="14" height="14" className="arrow-mini" />
              </button>
            ))}
          </div>
        </>}
        {stage === "confirm" && picked && <>
          <div className="card feature mb-16" style={{ padding: 20 }}>
            <div className="eyebrow mb-12">Confirmar agendamento</div>
            <h3 className="h2 mb-8">{picked.spec}</h3>
            <p className="body">{picked.time}</p>
            <p className="body mt-12" style={{ color: 'var(--ink-soft)', fontSize: 13 }}>O Maestro vai compartilhar seus dados de saúde relevantes com o especialista.</p>
          </div>
          <div className="action-list">
            <button className="action-item" onClick={() => setStage("done")}>
              <div className="icon-circle plasma"><Ic.Check width="16" height="16" /></div>
              <div><h5>Confirmar e compartilhar</h5><div className="tiny mono">LGPD · revogável</div></div>
            </button>
            <button className="action-item" onClick={() => setStage("pick")}>
              <div className="icon-circle"><Ic.Refresh width="16" height="16" /></div>
              <div><h5>Outro horário</h5></div>
            </button>
          </div>
        </>}
        {stage === "done" && <div style={{ textAlign: "center", padding: "20px 0" }}>
          <div className="orb lg" style={{ margin: "0 auto 18px" }} />
          <div className="h2 mb-8">Marcado<span style={{ color: 'var(--plasma)' }}>.</span></div>
          <p className="body mb-4">{picked?.spec} · {picked?.time}</p>
          <p className="tiny mono mb-24" style={{ color: 'var(--muted)' }}>Confirmação enviada por e-mail</p>
          <button className="btn plasma" onClick={() => { setBookingOpen(null); showToast("Agendamento confirmado"); }}>fechar</button>
        </div>}
      </div>
    </Sheet>
  );
}

// ── Cart ────
function CartSheet() {
  const { cartOpen, setCartOpen, shopping, showToast } = useApp();
  const [stage, setStage] = useSM("review");
  const [picked, setPicked] = useSM("ifood");

  useEM(() => { if (!cartOpen) setStage("review"); }, [cartOpen]);

  if (!cartOpen) return null;

  return (
    <Sheet open={cartOpen} onClose={() => setCartOpen(false)} eyebrow="Lista da semana" title="23 itens · pronto.">
      <div className="sheet-body">
        {stage === "review" && <>
          <div className="row-between mb-16">
            <div className="tiny mono">Agregado da semana</div>
            <div className="mono" style={{ color: 'var(--plasma)', fontWeight: 600, fontSize: 13 }}>R$ 287,40</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px 16px", padding: "16px 0", borderTop: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)" }}>
            {shopping.map((s, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                <span style={{ color: "var(--ink-soft)" }}>{s.name}</span>
                <span className="tiny mono">{s.qty}</span>
              </div>
            ))}
          </div>
          <div className="label mb-12 mt-16">Entregar com</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            {[
              { id: "ifood", name: "iFood", sub: "12h" },
              { id: "99", name: "99 Food", sub: "14h" },
              { id: "rappi", name: "Rappi", sub: "9h" },
            ].map(p => (
              <button key={p.id} onClick={() => setPicked(p.id)} style={{
                padding: "12px 8px", borderRadius: 12,
                background: picked === p.id ? 'var(--plasma)' : 'var(--surface)',
                color: picked === p.id ? '#FFFFFF' : 'var(--ink)',
                border: `1px solid ${picked === p.id ? 'var(--plasma)' : 'var(--hairline)'}`,
                fontFamily: 'inherit', cursor: 'pointer', textAlign: 'center',
                boxShadow: picked === p.id ? '0 0 16px -4px var(--plasma-glow)' : 'none',
              }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{p.name}</div>
                <div className="mono" style={{ fontSize: 10, opacity: 0.7, marginTop: 2 }}>{p.sub}</div>
              </button>
            ))}
          </div>
          <div className="tiny mono mt-16" style={{ color: 'var(--muted)', textAlign: 'center' }}>Você finaliza o pedido e pagamento no app do parceiro</div>
          <button className="btn plasma mt-16" onClick={() => setStage("done")}>
            Abrir no {picked === "ifood" ? "iFood" : picked === "99" ? "99 Food" : "Rappi"}
          </button>
        </>}
        {stage === "done" && <div style={{ textAlign: "center", padding: "20px 0" }}>
          <div className="orb lg" style={{ margin: "0 auto 18px", display: 'grid', placeItems: 'center' }}>
            <Ic.Check width="28" height="28" style={{ color: '#FFFFFF' }} />
          </div>
          <div className="h2 mb-8">Lista enviada.</div>
          <p className="body mb-8">23 itens · entrega amanhã 09–12h.</p>
          <p className="tiny mono mb-24" style={{ color: 'var(--muted)' }}>Finalize o pagamento no app do parceiro</p>
          <button className="btn plasma" onClick={() => { setCartOpen(false); showToast("Aberto no app parceiro"); }}>fechar</button>
        </div>}
      </div>
    </Sheet>
  );
}

window.MaestroSheet = MaestroSheet;
window.BoostSheet = BoostSheet;
window.CheckinSheet = CheckinSheet;
window.BookingSheet = BookingSheet;
window.CartSheet = CartSheet;
