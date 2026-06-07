// ── Despensa engine — "nunca faltar" (Direcionamento §7–§8) ──
// Pure, dependency-free forecasting. Estimates stock and the
// speed it runs out from PURCHASE HISTORY alone (no manual
// counting), applies a perishability buffer, adjusts for family
// composition, and modulates the recompra by active goals.
// Lives client-side here only because this is a prototype — in
// production this is the backend motor (see §3 of the doc).

const DAY_MS = 86400000;

// §7.3 — recompra buffer by perishability (days of folga).
const PERISH_BUFFER = { longo: 6, medio: 2.5, curto: 1 };

// §7.4 — consumption weight per person role (calibrável).
const ROLE_WEIGHT = { adulto: 1.0, adolescente: 0.9, "criança": 0.6 };

const STATUS_ORDER = { repor: 0, atencao: 1, ok: 2 };

function _median(xs) {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// Recency-weighted average — the most recent value weighs most,
// so a recent change in ritmo is felt without ignoring the past.
function _weightedAvg(xs) {
  if (!xs.length) return 0;
  let num = 0, den = 0;
  xs.forEach((v, i) => { const w = i + 1; num += v * w; den += w; });
  return num / den;
}

// Σ peso(role) of who actually lives in the house right now.
function householdFactor(people) {
  const f = (people || [])
    .filter(p => p.active)
    .reduce((a, p) => a + (ROLE_WEIGHT[p.role] || 1), 0);
  return f || 1;
}

// §7.1 — derive ritmo de consumo from the purchase series.
// purchases: [{ daysAgo, qty }]. Returns null on cold start (<2).
function consumptionStats(purchases, now) {
  const pts = (purchases || [])
    .map(p => ({ at: now - p.daysAgo * DAY_MS, qty: p.qty }))
    .sort((a, b) => a.at - b.at); // oldest → newest

  if (pts.length < 2) return null;

  const intervals = [];
  for (let i = 1; i < pts.length; i++) {
    intervals.push((pts[i].at - pts[i - 1].at) / DAY_MS);
  }
  const intervalMedio = _weightedAvg(intervals);          // resists drift
  const typicalQty = _median(pts.map(p => p.qty));        // resists party-buys
  const last = pts[pts.length - 1];
  return {
    intervalMedio,
    typicalQty,
    rate: typicalQty / intervalMedio,                     // unidades / dia
    lastQty: last.qty,
    daysSinceLast: (now - last.at) / DAY_MS,
    cycles: pts.length,
  };
}

function statusFor(daysLeft, buffer) {
  if (daysLeft <= buffer) return "repor";
  if (daysLeft <= 2 * buffer) return "atencao";
  return "ok";
}

// §8 — modulation. Goals don't change WHAT the motor does
// (prever a falta); they nudge o quê / quando da recompra.
// Returns a suggestion {kind, text} or null.
function modulate(product, ctx) {
  const { status, daysLeft, buffer } = ctx;
  const active = (ctx.goals || []).filter(g => g.active).map(g => g.type);

  // gasto + preço caindo + ainda dura → segurar a recompra.
  if (active.includes("gasto") && product.priceTrend === "down" && daysLeft > buffer) {
    return { kind: "segurar", text: `Preço caindo e ainda dura ~${Math.round(daysLeft)}d — vale segurar.` };
  }
  // proteína + existe troca de mesma faixa com mais proteína.
  if (active.includes("proteina") && status !== "ok" && product.swapProtein) {
    return { kind: "trocar", text: `+proteína: trocar por ${product.swapProtein} no mesmo preço.` };
  }
  // ultraprocessado + alternativa mais limpa no mesmo valor.
  if (active.includes("ultraprocessado") && status !== "ok" && product.swapClean) {
    return { kind: "trocar", text: `Menos processado: ${product.swapClean} no mesmo valor.` };
  }
  return null;
}

// §7.2–§7.4 — full evaluation of one product.
function evalPantryItem(product, ctx) {
  const { now, people, goals } = ctx;
  const buffer = PERISH_BUFFER[product.perishability] ?? 3;
  const stats = consumptionStats(product.purchases, now);

  let rate, lastQty, daysSinceLast, cycles, learned;
  if (stats) {
    learned = true;                                        // ritmo aprendido
    // §7.4 — scale vs the household captured no histórico.
    const fNow = householdFactor(people);
    const fHist = product.historyFactor || fNow;
    rate = stats.rate * (fNow / fHist);
    lastQty = stats.lastQty;
    daysSinceLast = stats.daysSinceLast;
    cycles = stats.cycles;
  } else {
    learned = false;                                       // §9 cold start: estimativa
    rate = product.defaultRate || (product.lastQty || 1) / 14;
    lastQty = product.lastQty || 1;
    daysSinceLast = product.lastDaysAgo || 0;
    cycles = (product.purchases || []).length;
  }

  const estimatedQty = Math.max(0, lastQty - rate * daysSinceLast);
  const daysLeft = rate > 0 ? estimatedQty / rate : Infinity;
  const status = statusFor(daysLeft, buffer);
  const suggestion = modulate(product, { status, daysLeft, buffer, goals });

  return {
    id: product.id,
    name: product.canonical,
    category: product.category,
    unit: product.unit,
    perishability: product.perishability,
    essential: !!product.essential,
    buyQty: product.buyQty || `${lastQty} ${product.unit}`,
    rate,
    estimatedQty,
    daysLeft,
    buffer,
    status,
    learned,
    cycles,
    suggestion,
  };
}

// Whole-pantry pass, sorted by urgency (repor → atencao → ok,
// then by days_left). Feeds the Home/Despensa surfaces.
function computePantry(products, ctx) {
  const items = (products || []).map(p => evalPantryItem(p, ctx));
  items.sort((a, b) =>
    (STATUS_ORDER[a.status] - STATUS_ORDER[b.status]) ||
    (a.daysLeft - b.daysLeft));
  return items;
}

// Simulated NFC-e scan (§6): a "compra" recarrega o estoque —
// pushes a fresh purchase (daysAgo: 0) onto each scanned product.
function applyPurchase(products, lines) {
  const byId = {};
  lines.forEach(l => { byId[l.id] = l; });
  return products.map(p => {
    const line = byId[p.id];
    if (!line) return p;
    const aged = (p.purchases || []).map(x => ({ ...x }));
    return { ...p, purchases: [...aged, { daysAgo: 0, qty: line.qty }], lastDaysAgo: 0, lastQty: line.qty };
  });
}

window.PantryEngine = {
  PERISH_BUFFER, ROLE_WEIGHT,
  householdFactor, consumptionStats, statusFor, modulate,
  evalPantryItem, computePantry, applyPurchase,
};
