// ── COMIDA ─ daily / weekly / monthly + feedback motor ──
const { useState: useSC } = React;

const WEEK_PLAN = [
  { day: "Seg", date: "11", meals: ["Tapioca + ovos", "Iogurte + castanha", "Frango + arroz integral", "Whey + banana", "Salmão + legumes"] },
  { day: "Ter", date: "12", meals: ["Aveia + frutas", "Mix castanha", "Strogonoff fitness", "Rap10 + atum", "Omelete + salada"] },
  { day: "Qua", date: "13", meals: ["Tapioca + queijo", "Iogurte + mel", "Carne moída + abóbora", "Whey + pasta amendoim", "Frango grelhado + brócolis"] },
  { day: "Qui", date: "14", meals: ["Crepioca + ovo", "Pera + amêndoas", "Filé peixe + quinoa", "Vitamina banana", "Sopa de legumes + frango"] },
  { day: "Sex", date: "15", meals: ["Iogurte + granola", "Maçã + amendoim", "Frango xadrez + arroz", "Pão integral + ovo", "Salmão + batata-doce"] },
  { day: "Sáb", date: "16", meals: ["Café da manhã livre", "Fruta", "Almoço de família", "Whey + banana", "Wrap caseiro"] },
  { day: "Dom", date: "17", meals: ["Brunch livre", "—", "Churrasco moderado", "Fruta + castanha", "Sopa leve"] },
];

const MONTH_THEMES = [
  { week: "Sem 1", theme: "Anti-inflamatório", focus: "Salmão · cúrcuma · folhas verdes", kcal: "1980", proteins: "138g" },
  { week: "Sem 2", theme: "Volume + força", focus: "Frango · arroz integral · ovos", kcal: "2200", proteins: "165g" },
  { week: "Sem 3", theme: "Recuperação", focus: "Peixes · castanhas · vegetais coloridos", kcal: "2050", proteins: "142g" },
  { week: "Sem 4", theme: "Definição", focus: "Proteínas magras · vegetais · menos carbo", kcal: "1850", proteins: "155g" },
];

function ScreenComida() {
  const { tab, meals, toggleMeal, setCartOpen, recipeStates, setRecipeStates, filters, setFilters,
          mealFeedback, setMealFeedback, planView, setPlanView, showToast } = useApp();
  const [activeFeedback, setActiveFeedback] = useSC(null);

  if (tab !== "comida") return null;

  const recipes = [
    { id: "r1", title: "Bowl de salmão com quinoa", time: "25min", kcal: 540 },
    { id: "r2", title: "Frango caipira com batata-doce", time: "35min", kcal: 480 },
    { id: "r3", title: "Omelete de claras com cogumelos", time: "12min", kcal: 280 },
    { id: "r4", title: "Açaí na tigela com granola", time: "8min", kcal: 390 },
  ];

  const rateRecipe = (id, dir) => setRecipeStates(s => ({ ...s, [id]: dir }));
  const toggleFilter = (k) => setFilters(f => ({ ...f, [k]: !f[k] }));

  const handleMealCheck = (m) => {
    if (!m.done) {
      toggleMeal(m.id);
      setActiveFeedback(m.id);
    } else {
      toggleMeal(m.id);
    }
  };

  const submitFeedback = (mealId, data) => {
    setMealFeedback(prev => ({ ...prev, [mealId]: { ...(prev[mealId] || {}), ...data } }));
  };

  const closeFeedback = () => {
    setActiveFeedback(null);
    showToast("Feedback enviado · ajustando dieta");
  };

  const doneCount = meals.filter(m => m.done).length;
  const totalKcal = meals.filter(m => m.done).reduce((a, m) => a + m.kcal, 0);
  const totalProtein = meals.filter(m => m.done).reduce((a, m) => a + m.protein, 0);

  return (
    <section className="screen active" data-screen-label="Comida">
      <div className="screen-head">
        <div className="eyebrow">Pilar 02 — Combustível</div>
        <h1 className="h1" style={{ marginTop: 8 }}>Sua mesa.</h1>
      </div>

      <div className="metric-grid" style={{ marginBottom: 22 }}>
        <div className="metric"><div className="label">Refeições</div><div className="v">{doneCount}<small>/{meals.length}</small></div><div className="delta">do dia</div></div>
        <div className="metric"><div className="label">Kcal</div><div className="v">{totalKcal}</div><div className="delta">/ 2.150 meta</div></div>
        <div className="metric"><div className="label">Proteína</div><div className="v">{totalProtein}<small>g</small></div><div className="delta">/ 140g meta</div></div>
        <div className="metric"><div className="label">Água</div><div className="v">1,4<small>L</small></div><div className="delta warn">▼ 600ml meta</div></div>
      </div>

      {/* Plan toggle: today / week / month */}
      <div className="plan-toggle">
        <button className={planView === "today" ? "active" : ""} onClick={() => setPlanView("today")}>Hoje</button>
        <button className={planView === "week" ? "active" : ""} onClick={() => setPlanView("week")}>Semana</button>
        <button className={planView === "month" ? "active" : ""} onClick={() => setPlanView("month")}>Mês</button>
      </div>

      {planView === "today" && (
        <>
          <div className="label mb-12">Você quer</div>
          <div className="chips" style={{ marginBottom: 24 }}>
            {Object.keys(filters).map(k => (
              <button key={k} className={`chip ${filters[k] ? "active" : ""}`} onClick={() => toggleFilter(k)}>{k}</button>
            ))}
          </div>

          <div className="row-between mb-16">
            <div className="label">Hoje</div>
            <span className="tiny">{doneCount}/{meals.length} feitas</span>
          </div>

          {meals.map(m => (
            <React.Fragment key={m.id}>
              <div className={`meal ${m.done ? "done" : ""}`} onClick={() => handleMealCheck(m)}>
                <div className="meal-time">{m.time}</div>
                <div>
                  <div className="meal-name">{m.name}{m.next && !m.done ? " · próximo" : ""}</div>
                  <div className="meal-dish">{m.dish}</div>
                  <div className="meal-kcal">{m.kcal} kcal · {m.protein}g proteína {m.done ? "· ✓" : ""}</div>
                </div>
                <button className="meal-check" onClick={(e) => { e.stopPropagation(); handleMealCheck(m); }} aria-label="check">
                  {m.done && <Ic.Check />}
                </button>
              </div>
              {activeFeedback === m.id && (
                <MealFeedback meal={m}
                  current={mealFeedback[m.id] || {}}
                  onSubmit={(data) => submitFeedback(m.id, data)}
                  onClose={closeFeedback} />
              )}
            </React.Fragment>
          ))}

          <button className="basket mt-32" onClick={() => setCartOpen(true)}>
            <div className="icon-circle"><Ic.Cart width="18" height="18" /></div>
            <div>
              <h4>23 itens prontos</h4>
              <div className="tiny">Sua lista da semana · R$ 287</div>
            </div>
            <div className="delivery">iFood ›</div>
          </button>

          <div className="row-between mt-32 mb-12">
            <div className="label">Receitas pra você</div>
            <span className="tiny">baseado no seu feedback</span>
          </div>

          <div className="recipes">
            {recipes.map(r => (
              <div key={r.id} className={`recipe ${recipeStates[r.id] === "down" ? "removed" : ""}`}>
                <div className="recipe-img">
                  <span>🥗</span>
                  <div className="recipe-rate">
                    <button className="rate-btn" onClick={() => rateRecipe(r.id, "up")}><Ic.Up width="11" height="11" /></button>
                    <button className="rate-btn" onClick={() => rateRecipe(r.id, "down")}><Ic.Down width="11" height="11" /></button>
                  </div>
                </div>
                <div className="recipe-body">
                  <h4>{r.title}</h4>
                  <div className="recipe-meta"><span>⏱ {r.time}</span><span>● {r.kcal}kcal</span></div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {planView === "week" && (
        <>
          <div className="row-between mb-16">
            <div className="label">Semana de 11–17 nov</div>
            <button className="fb-detail-link">editar plano</button>
          </div>
          {WEEK_PLAN.map((d, i) => (
            <div key={i} className="daycard" style={{ padding: 16 }}>
              <div className="row-between mb-12">
                <div>
                  <span className="meal-name" style={{ marginBottom: 0 }}>{d.day} {d.date}</span>
                </div>
                <span className="tag">{d.meals.length} refeições</span>
              </div>
              <div style={{ display: "grid", gap: 6 }}>
                {d.meals.map((meal, j) => (
                  <div key={j} style={{ fontSize: 13, color: "var(--ink-soft)", display: "flex", gap: 8 }}>
                    <span style={{ color: "var(--muted)", minWidth: 28, fontFeatureSettings: "'tnum'", fontSize: 11, fontWeight: 700 }}>{["07h","10h","12h","16h","19h"][j]}</span>
                    <span>{meal}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
          <button className="cta-banner dark mt-32" onClick={() => setCartOpen(true)} style={{ fontFamily: "inherit", textAlign: "left" }}>
            <div className="icon-circle"><Ic.Cart width="18" height="18" /></div>
            <div>
              <h4>Lista da semana toda</h4>
              <p>Maestro agrega tudo · R$ 287, 23 itens</p>
            </div>
            <div className="arrow"><Ic.Arrow width="14" height="14" /></div>
          </button>
        </>
      )}

      {planView === "month" && (
        <>
          <div className="row-between mb-16">
            <div className="label">Novembro · 4 semanas</div>
            <span className="tiny">tema do mês</span>
          </div>
          {MONTH_THEMES.map((m, i) => (
            <div key={i} className="daycard" style={{ padding: 18 }}>
              <div className="row-between mb-12">
                <div className="label">{m.week}</div>
                {i === 0 && <span className="tag dark">atual</span>}
              </div>
              <h3 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.03em", marginBottom: 6 }}>{m.theme}</h3>
              <p style={{ marginBottom: 10 }}>{m.focus}</p>
              <div style={{ display: "flex", gap: 16, fontSize: 11, color: "var(--muted)", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 700 }}>
                <span>{m.kcal} kcal/dia</span>
                <span>{m.proteins} prot</span>
              </div>
            </div>
          ))}
          <div className="insight">
            <blockquote>Seu mês adapta de acordo com seu <em>feedback semanal</em>. Quanto mais você marca o que gosta, mais preciso fica.</blockquote>
            <cite>Maestro · motor de dieta</cite>
          </div>
        </>
      )}
    </section>
  );
}

// ── Meal feedback widget ───────────────────────────────
function MealFeedback({ meal, current, onSubmit, onClose }) {
  const [liked, setLiked] = useSC(current.liked ?? null);
  const [tags, setTags] = useSC(current.tags || []);
  const [showDetail, setShowDetail] = useSC(false);
  const [note, setNote] = useSC(current.note || "");

  const TAGS_LIKE = ["Sabor bom", "Saciou", "Fácil de fazer", "Quero de novo"];
  const TAGS_DISLIKE = ["Sem sabor", "Não saciou", "Trabalhoso", "Não curti"];

  const toggleTag = (t) => {
    setTags(arr => arr.includes(t) ? arr.filter(x => x !== t) : [...arr, t]);
  };

  const send = (likedNow) => {
    setLiked(likedNow);
    onSubmit({ liked: likedNow, tags, note });
    if (!showDetail) setTimeout(onClose, 600);
  };

  return (
    <div className="meal-feedback">
      <div className="question">Como foi <em style={{ fontStyle: "normal", fontWeight: 700 }}>{meal.dish.split(",")[0].toLowerCase()}</em>?</div>
      <div className="feedback-row">
        <button className={`fb-btn ${liked === true ? "active" : ""}`} onClick={() => send(true)}>
          <Ic.Up width="14" height="14" /> gostei
        </button>
        <button className={`fb-btn warm ${liked === false ? "active" : ""}`} onClick={() => send(false)}>
          <Ic.Down width="14" height="14" /> não curti
        </button>
      </div>

      {liked !== null && (
        <>
          <div className="fb-tags">
            {(liked ? TAGS_LIKE : TAGS_DISLIKE).map(t => (
              <button key={t} className={`chip ${tags.includes(t) ? "active" : ""}`} onClick={() => toggleTag(t)}>{t}</button>
            ))}
          </div>
          {!showDetail ? (
            <button className="fb-detail-link" onClick={() => setShowDetail(true)}>+ adicionar detalhes</button>
          ) : (
            <textarea className="fb-textarea"
              placeholder="Conta mais — ingrediente que ficou ruim, sugestão de troca, hora difícil…"
              value={note}
              onChange={(e) => setNote(e.target.value)} />
          )}
          <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
            <button className="btn-mini warm" style={{ flex: 1 }} onClick={() => { onSubmit({ liked, tags, note }); onClose(); }}>enviar</button>
            <button className="btn-mini" onClick={onClose}>pular</button>
          </div>
        </>
      )}
    </div>
  );
}

Object.assign(window, { ScreenComida });
