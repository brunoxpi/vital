// ── LOJA ───────────────────────────────────────────────
const { useState: useSL } = React;

function ScreenLoja() {
  const { tab, watching, toggleWatch, partners, setPartners, showToast, openMaestro } = useApp();
  const watchers = Array.from(watching || []);
  const setWatchers = () => {}; // legacy noop

  if (tab !== "loja") return null;

  const products = [
    { id: "p1", cat: "Suplementos", name: "Whey isolado · 900g", brand: "Growth", price: "R$ 169", was: "R$ 219", deal: 23, watch: true, badge: "BOM PREÇO" },
    { id: "p2", cat: "Suplementos", name: "Creatina monohidratada", brand: "Integralmédica", price: "R$ 89", was: "R$ 119", deal: 25, watch: true, badge: "BOM PREÇO" },
    { id: "p3", cat: "Vestuário", name: "Tênis de corrida · Pegasus 41", brand: "Nike", price: "R$ 749", was: "R$ 899", deal: 16, watch: false, badge: "" },
    { id: "p4", cat: "Equipamento", name: "Halteres ajustáveis 2-24kg", brand: "FlexFit", price: "R$ 1.890", was: null, deal: 0, watch: false, badge: "FRETE GRÁTIS" },
    { id: "p5", cat: "Vestuário", name: "Camiseta Dri-FIT · pack 3", brand: "Nike", price: "R$ 199", was: "R$ 249", deal: 20, watch: false, badge: "" },
    { id: "p6", cat: "Equipamento", name: "Tapete de yoga 6mm", brand: "Manduka", price: "R$ 289", was: null, deal: 0, watch: false, badge: "" },
  ];

  const togglePartner = (k) => setPartners(p => ({ ...p, [k]: !p[k] }));
  const onToggleWatch = (id) => {
    const wasOn = watchers.includes(id);
    toggleWatch(id);
    showToast(wasOn ? "Watcher desativado" : "Watcher ativado · te aviso quando cair");
  };

  return (
    <section className="screen active" data-screen-label="Loja">
      <div className="screen-head">
        <div className="eyebrow">Pilar 04 — Estrutura</div>
        <h1 className="h1" style={{ marginTop: 8 }}>Loja<em>.</em></h1>
        <p className="body" style={{ marginTop: 12 }}>Tudo que você precisa pra continuar — no preço certo, na hora certa.</p>
      </div>

      {/* Price Watcher Hero */}
      <div className="daycard feature" style={{ marginBottom: 24 }}>
        <div className="row-between mb-12">
          <div>
            <div className="label" style={{ marginBottom: 6 }}>● Watcher Pro · ativo</div>
            <h3 className="h2 fr">2 itens <em>no preço bom.</em></h3>
          </div>
          <div className="icon-circle"><Ic.Tag width="20" height="20" /></div>
        </div>
        <p>Comparei contra os últimos 60 dias em 4 mercados. Whey e creatina estão abaixo da média.</p>
        <button className="btn warm" style={{ marginTop: 14, width: "auto" }} onClick={() => openMaestro({ from: "loja" })}>
          ver oportunidades
        </button>
      </div>

      <div className="label mb-12">Conectado com</div>
      <div className="partners">
        {[
          { id: "amazon", name: "Amazon", sub: partners.amazon ? "● conectado" : "conectar" },
          { id: "mercadolivre", name: "Mercado Livre", sub: partners.mercadolivre ? "● conectado" : "conectar" },
          { id: "natue", name: "Natue", sub: partners.natue ? "● conectado" : "conectar" },
        ].map(p => (
          <button key={p.id} className={`partner ${partners[p.id] ? "connected" : ""}`} onClick={() => togglePartner(p.id)}>
            <b>{p.name}</b><span>{p.sub}</span>
          </button>
        ))}
      </div>

      <div className="row-between mt-32 mb-16">
        <div className="label">Recomendado pra você</div>
        <span className="tiny">{products.filter(p => p.watch).length} no preço bom</span>
      </div>

      <div className="products">
        {products.map(p => (
          <div key={p.id} className="product">
            <div className="product-img">
              {p.badge && <div className={`product-badge ${p.deal >= 20 ? "warm" : ""}`}>{p.badge}</div>}
              <span style={{ fontSize: 28 }}>
                {p.cat === "Suplementos" ? "💊" : p.cat === "Vestuário" ? "👟" : "🏋"}
              </span>
            </div>
            <div className="product-body">
              <div className="tiny" style={{ marginBottom: 4 }}>{p.brand}</div>
              <h4>{p.name}</h4>
              <div className="price-row">
                <div>
                  <div className="price-now">{p.price}</div>
                  {p.was && <div className="price-was">{p.was}</div>}
                </div>
                <button className={`watch-btn ${watchers.includes(p.id) ? "active" : ""}`} onClick={() => onToggleWatch(p.id)}>
                  {watchers.includes(p.id) ? "● watching" : "watch"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="cta-banner dark mt-32" onClick={() => openMaestro({ from: "loja" })}>
        <Ic.Tag width="28" height="28" />
        <div>
          <h4>Watcher Pro · R$ 19/mês</h4>
          <p>Histórico de preço · alerta quando cai · análise por item</p>
        </div>
        <div className="arrow"><Ic.Arrow width="14" height="14" /></div>
      </div>
    </section>
  );
}

Object.assign(window, { ScreenLoja });
