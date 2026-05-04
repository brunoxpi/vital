// ── Shared UI primitives ───────────────────────────────
const { useState: useStateUI, useEffect: useEffectUI, useRef: useRefUI } = React;

function StatusBar() {
  const t = new Date();
  const time = `${t.getHours()}:${String(t.getMinutes()).padStart(2, "0")}`;
  return (
    <div className="statusbar">
      <span>{time}</span>
      <div className="icons">
        <Ic.Signal /><Ic.Wifi /><Ic.Battery />
      </div>
    </div>
  );
}

function Tabbar() {
  const { tab, setTab } = useApp();
  const tabs = [
    { id: "home", label: "Início", Icon: Ic.Home },
    { id: "saude", label: "Saúde", Icon: Ic.Heart },
    { id: "comida", label: "Comida", Icon: Ic.Bag },
    { id: "treino", label: "Treino", Icon: Ic.Dumb },
    { id: "loja", label: "Loja", Icon: Ic.Shop },
  ];
  return (
    <nav className="tabbar" role="tablist">
      {tabs.map(({ id, label, Icon }) => (
        <button key={id}
          className="tab-btn"
          aria-current={tab === id ? "page" : undefined}
          onClick={() => setTab(id)}>
          <Icon />
          {label}
        </button>
      ))}
    </nav>
  );
}

// Generic bottom sheet
function Sheet({ open, onClose, children, title, eyebrow }) {
  if (!open) return null;
  return (
    <>
      <div className="sheet-backdrop" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true">
        <div className="sheet-handle" />
        {(title || eyebrow) && (
          <div className="sheet-head">
            {eyebrow && <div className="eyebrow" style={{ marginBottom: 4 }}>{eyebrow}</div>}
            {title && <div className="h2 fr">{title}</div>}
          </div>
        )}
        {children}
      </div>
    </>
  );
}

function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  return (
    <div style={{
      position: "absolute", bottom: 110, left: "50%", transform: "translateX(-50%)",
      background: "var(--ink)", color: "var(--surface-2)",
      padding: "10px 18px", borderRadius: 100,
      fontSize: 13, fontWeight: 600,
      zIndex: 30,
      boxShadow: "0 14px 30px -6px rgba(40,30,20,0.4)",
      animation: "msg-in .3s ease",
    }}>{toast}</div>
  );
}

// Daily check-in modal (vital pulse capture)
function CheckinSheet() {
  const { checkinOpen, setCheckinOpen, showToast, openMaestro } = useApp();
  const [stage, setStage] = useStateUI("intro"); // intro -> recording -> done
  const [secs, setSecs] = useStateUI(0);

  useEffectUI(() => {
    if (stage !== "recording") return;
    const id = setInterval(() => setSecs(s => {
      if (s >= 90) { setStage("done"); clearInterval(id); return 90; }
      return s + 1;
    }), 100); // sped up for demo
    return () => clearInterval(id);
  }, [stage]);

  useEffectUI(() => {
    if (!checkinOpen) { setStage("intro"); setSecs(0); }
  }, [checkinOpen]);

  return (
    <Sheet open={checkinOpen} onClose={() => setCheckinOpen(false)} eyebrow="Check-in diário" title={stage === "done" ? "Recebido." : "90 segundos."}>
      <div className="sheet-body">
        {stage === "intro" && <>
          <p className="body" style={{ marginBottom: 18 }}>
            Conte como você dormiu, como tá o corpo, o que comeu. O Maestro adapta sua dieta e treino com base nisso.
          </p>
          <div className="action-list">
            <button className="action-item" onClick={() => setStage("recording")}>
              <div className="icon-circle"><Ic.Mic width="18" height="18" /></div>
              <div><h5>Gravar áudio · 90s</h5><div className="tiny">Maestro transcreve e processa</div></div>
              <Ic.ArrowR width="14" height="14" className="arrow-mini" />
            </button>
            <button className="action-item" onClick={() => setStage("recording")}>
              <div className="icon-circle"><Ic.Video width="18" height="18" /></div>
              <div><h5>Gravar vídeo · 90s</h5><div className="tiny">Lê linguagem corporal também</div></div>
              <Ic.ArrowR width="14" height="14" className="arrow-mini" />
            </button>
            <button className="action-item" onClick={() => setStage("recording")}>
              <div className="icon-circle"><Ic.Send width="18" height="18" /></div>
              <div><h5>Escrever</h5><div className="tiny">Pulo rápido</div></div>
              <Ic.ArrowR width="14" height="14" className="arrow-mini" />
            </button>
          </div>
        </>}
        {stage === "recording" && <div style={{ textAlign: "center", padding: "20px 0 30px" }}>
          <div style={{
            width: 120, height: 120, margin: "0 auto 24px",
            borderRadius: "50%",
            background: "radial-gradient(circle, var(--vital), var(--vital-2))",
            position: "relative",
            animation: "glow 1.6s infinite",
          }} />
          <div className="fr" style={{ fontSize: 56, letterSpacing: "-0.04em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
            0:{String(Math.floor(secs / 10) * 10).padStart(2, "0")}
          </div>
          <div className="tiny" style={{ marginTop: 8 }}>{secs >= 90 ? "Processando…" : "Estou ouvindo"}</div>
          <button className="btn ghost" style={{ width: "auto", marginTop: 24 }} onClick={() => setStage("done")}>parar agora</button>
        </div>}
        {stage === "done" && <>
          <div className="msg">
            <div className="maestro-av" />
            <div className="msg-bubble editorial">
              Você dormiu mal e tá com a lombar tensa. Ajustei o treino pra <em>core leve</em> e troquei o almoço por algo anti-inflamatório.
            </div>
          </div>
          <div className="action-list">
            <button className="action-item" onClick={() => { setCheckinOpen(false); openMaestro("checkin"); showToast("Plano do dia atualizado"); }}>
              <div className="icon-circle"><Ic.Check width="16" height="16" /></div>
              <div><h5>Aceitar mudanças</h5><div className="tiny">Aplica no treino e na dieta de hoje</div></div>
            </button>
            <button className="action-item" onClick={() => setCheckinOpen(false)}>
              <div className="icon-circle"><Ic.Refresh width="16" height="16" /></div>
              <div><h5>Manter plano original</h5><div className="tiny">Você sabe o que é melhor pra você</div></div>
            </button>
          </div>
        </>}
      </div>
    </Sheet>
  );
}

// Generic booking sheet (telemed / specialist)
function BookingSheet() {
  const { bookingOpen, setBookingOpen, showToast } = useApp();
  const [stage, setStage] = useStateUI("pick"); // pick -> confirm -> done
  const [pickedSlot, setPickedSlot] = useStateUI(null);

  useEffectUI(() => {
    if (!bookingOpen) { setStage("pick"); setPickedSlot(null); }
  }, [bookingOpen]);

  if (!bookingOpen) return null;

  const data = bookingOpen;
  const slots = data.slots || [
    { time: "Hoje · 18:00", who: "Dr. Ana Caetano", spec: "Cardiologia", plan: "Bradesco · coberto" },
    { time: "Amanhã · 09:30", who: "Dr. Felipe Lima", spec: "Endocrinologia", plan: "Bradesco · coberto" },
    { time: "Terça · 14:00", who: "Dra. Rita Marques", spec: "Nutrologia", plan: "Bradesco · coberto" },
    { time: "Quinta · 11:00", who: "Dr. Pedro Sousa", spec: "Clínica geral", plan: "Bradesco · coberto" },
  ];

  return (
    <Sheet open={!!bookingOpen} onClose={() => setBookingOpen(null)}
           eyebrow={data.eyebrow || "Agendar"} title={data.title || "Especialistas perto de você."}>
      <div className="sheet-body">
        {stage === "pick" && <>
          <p className="body" style={{ marginBottom: 14 }}>Filtrados por cobertura do seu plano. Pague só a coparticipação.</p>
          <div className="action-list">
            {slots.map((s, i) => (
              <button key={i} className="action-item" onClick={() => { setPickedSlot(s); setStage("confirm"); }}>
                <div className="icon-circle"><Ic.Calendar width="18" height="18" /></div>
                <div style={{ flex: 1 }}>
                  <h5>{s.time}</h5>
                  <div className="tiny">{s.who} · {s.spec}</div>
                  <div className="tiny" style={{ color: "var(--leaf)", marginTop: 2 }}>{s.plan}</div>
                </div>
                <Ic.ArrowR width="14" height="14" className="arrow-mini" />
              </button>
            ))}
          </div>
        </>}
        {stage === "confirm" && pickedSlot && <>
          <div className="daycard feature" style={{ margin: 0 }}>
            <div className="label" style={{ marginBottom: 6 }}>Confirmação</div>
            <h3 className="fr" style={{ marginBottom: 8 }}>{pickedSlot.who}</h3>
            <p>{pickedSlot.spec} · {pickedSlot.time}</p>
            <p style={{ marginTop: 8 }}>Maestro vai compartilhar seus exames recentes, dieta da semana e check-ins.</p>
          </div>
          <div className="action-list" style={{ marginTop: 16 }}>
            <button className="action-item" onClick={() => setStage("done")}>
              <div className="icon-circle"><Ic.Check width="16" height="16" /></div>
              <div><h5>Confirmar e compartilhar dados</h5><div className="tiny">LGPD: você pode revogar a qualquer momento</div></div>
            </button>
            <button className="action-item" onClick={() => setStage("pick")}>
              <div className="icon-circle"><Ic.Refresh width="16" height="16" /></div>
              <div><h5>Escolher outro horário</h5></div>
            </button>
          </div>
        </>}
        {stage === "done" && <div style={{ textAlign: "center", padding: "20px 0" }}>
          <div className="maestro-av lg" style={{ margin: "0 auto 18px" }} />
          <div className="h2 fr" style={{ marginBottom: 10 }}>Marcado<em style={{ fontStyle: "italic", color: "var(--vital)" }}>.</em></div>
          <p className="body" style={{ marginBottom: 20 }}>{pickedSlot.who} · {pickedSlot.time}</p>
          <button className="btn" onClick={() => { setBookingOpen(null); showToast("Agendamento confirmado"); }}>fechar</button>
        </div>}
      </div>
    </Sheet>
  );
}

// Cart sheet (Comida shopping list)
function CartSheet() {
  const { cartOpen, setCartOpen, shopping, partners, setPartners, showToast } = useApp();
  const [stage, setStage] = useStateUI("review");
  const [picked, setPicked] = useStateUI("ifood");

  useEffectUI(() => {
    if (!cartOpen) setStage("review");
  }, [cartOpen]);

  if (!cartOpen) return null;
  const total = "R$ 287,40";

  return (
    <Sheet open={cartOpen} onClose={() => setCartOpen(false)} eyebrow="Lista da semana" title="23 itens · pronto.">
      <div className="sheet-body">
        {stage === "review" && <>
          <div className="row-between mb-12">
            <div className="tiny">Agregado das suas refeições da semana</div>
            <div className="tiny" style={{ color: "var(--vital)", fontWeight: 700 }}>{total}</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 14px", padding: "12px 0", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
            {shopping.map((s, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                <span style={{ color: "var(--ink-soft)" }}>{s.name}</span>
                <span className="tiny">{s.qty}</span>
              </div>
            ))}
          </div>
          <div className="label mb-12" style={{ marginTop: 18 }}>Entregar com</div>
          <div className="partners">
            {[
              { id: "ifood", name: "iFood", sub: "Mercado · 12h" },
              { id: "99", name: "99 Food", sub: "Hoje · 14h" },
              { id: "rappi", name: "Rappi", sub: "Saúde · 9h" },
            ].map(p => (
              <button key={p.id} className={`partner ${picked === p.id ? "connected" : ""}`} onClick={() => setPicked(p.id)}>
                <b>{p.name}</b>
                <span>{picked === p.id ? "● selecionado" : p.sub}</span>
              </button>
            ))}
          </div>
          <button className="btn warm" style={{ marginTop: 20 }} onClick={() => setStage("done")}>
            enviar pro {picked === "ifood" ? "iFood" : picked === "99" ? "99 Food" : "Rappi"}
          </button>
        </>}
        {stage === "done" && <div style={{ textAlign: "center", padding: "20px 0" }}>
          <div style={{
            width: 80, height: 80, margin: "0 auto 18px",
            borderRadius: "50%", background: "var(--leaf)",
            display: "grid", placeItems: "center", color: "#fff",
          }}>
            <Ic.Check width="36" height="36" />
          </div>
          <div className="h2 fr" style={{ marginBottom: 8 }}>Carrinho enviado.</div>
          <p className="body" style={{ marginBottom: 18 }}>23 itens · entrega amanhã, 09–12h.</p>
          <button className="btn" onClick={() => { setPartners(p => ({ ...p, [picked]: true })); setCartOpen(false); showToast("Pronto, é só pagar no app parceiro"); }}>fechar</button>
        </div>}
      </div>
    </Sheet>
  );
}

Object.assign(window, { StatusBar, Tabbar, Sheet, Toast, CheckinSheet, BookingSheet, CartSheet });
