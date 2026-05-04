// ── State, data, personas ──────────────────────────────
const { useState, useEffect, useRef, useMemo, useCallback, createContext, useContext } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "clay",
  "density": "comfort",
  "maestroTone": "concierge",
  "dataState": "day30",
  "priceWatcher": true,
  "showQuietNudge": true
}/*EDITMODE-END*/;

// Maestro tone presets
const MAESTRO_TONES = {
  concierge: {
    name: "Concierge",
    greet: "Bom dia, Lucas. Olhei seus dados.",
    style: "editorial",
    quiet: { home: "Vit. D baixa nos exames. Posso reservar 14h terça?", saude: "Hemograma há 8 meses. Prioridade.", comida: "Carrinho montado. Confirma quando quiser.", treino: "Dormiu pouco. Sugiro reduzir 20%.", loja: "Whey caiu 23% essa semana." },
  },
  proactive: {
    name: "Proativo",
    greet: "Tem 3 coisas resolvidas pra você hoje.",
    style: "warm",
    quiet: { home: "Agendei endócrino terça 14h. Confirma?", saude: "Hemograma marcado pra quinta.", comida: "Carrinho 23 itens. Entrega amanhã.", treino: "Treino ajustado: -20% carga hoje.", loja: "Whey: melhor preço em 60 dias agora." },
  },
  coach: {
    name: "Coach",
    greet: "Boa, Lucas. Pronto pra começar?",
    style: "warm",
    quiet: { home: "Que tal agendar o endócrino agora?", saude: "Bora marcar o hemograma?", comida: "Confirma o cardápio da semana?", treino: "Tá pronto pro treino?", loja: "Quer ativar o Watcher de preços?" },
  },
  oracle: {
    name: "Oráculo",
    greet: "Hoje, leveza.",
    style: "editorial",
    quiet: { home: "Movimento.", saude: "Cuide do sangue.", comida: "Verde.", treino: "Suave.", loja: "Espere." },
  },
};

// Initial app data — will branch on dataState tweak
const PROFILE = { name: "Lucas", initial: "L", plan: "Bradesco Saúde", goal: "Hipertrofia + saúde geral" };

const INITIAL_MEALS = [
  { id: "m1", time: "07:30", name: "Café da manhã", dish: "Tapioca com ovo mexido + café preto", kcal: 320, protein: 22, done: true },
  { id: "m2", time: "10:00", name: "Lanche", dish: "Iogurte natural com 2 castanhas-do-pará", kcal: 180, protein: 9, done: true },
  { id: "m3", time: "12:30", name: "Almoço", dish: "Frango grelhado, arroz integral e brócolis no vapor", kcal: 520, protein: 42, done: false, next: true },
  { id: "m4", time: "16:00", name: "Lanche da tarde", dish: "Whey + banana + pasta de amendoim", kcal: 290, protein: 28, done: false },
  { id: "m5", time: "19:30", name: "Jantar", dish: "Salmão com legumes assados e batata-doce", kcal: 480, protein: 38, done: false },
];

const INITIAL_EXAMS_OCR = [
  { id: "e1", name: "Hemoglobina", val: "14,8", unit: "g/dL", ref: "13,5–17,5", status: "ok" },
  { id: "e2", name: "Vitamina D", val: "22", unit: "ng/mL", ref: ">30 desejável", status: "warn" },
  { id: "e3", name: "Colesterol total", val: "198", unit: "mg/dL", ref: "<200", status: "ok" },
  { id: "e4", name: "LDL", val: "118", unit: "mg/dL", ref: "<130", status: "ok" },
  { id: "e5", name: "HDL", val: "52", unit: "mg/dL", ref: ">40", status: "ok" },
  { id: "e6", name: "Triglicérides", val: "162", unit: "mg/dL", ref: "<150", status: "warn" },
  { id: "e7", name: "Glicemia jejum", val: "92", unit: "mg/dL", ref: "<100", status: "ok" },
  { id: "e8", name: "TSH", val: "1,8", unit: "mUI/L", ref: "0,4–4,5", status: "ok" },
];

const INITIAL_EXERCISES = [
  { id: "x1", n: "01", name: "Supino reto com halteres", sets: 4, reps: 10, load: 22, done: false },
  { id: "x2", n: "02", name: "Crucifixo inclinado", sets: 3, reps: 12, load: 14, done: false },
  { id: "x3", n: "03", name: "Crossover na polia", sets: 3, reps: 15, load: 12, done: false },
  { id: "x4", n: "04", name: "Tríceps testa", sets: 4, reps: 10, load: 18, done: false },
  { id: "x5", n: "05", name: "Tríceps na corda", sets: 3, reps: 12, load: 25, done: false },
];

const INITIAL_PRODUCTS = [
  { id: "p1", name: "Whey Isolado Concentrado 900g", price: 169, was: 219, img: "gold", tag: "+ proteína", icon: "whey", history: [220, 215, 198, 210, 219, 199, 169], status: "deal", lowest: 159 },
  { id: "p2", name: "Vitamina D3 2000UI · 60 cápsulas", price: 79, was: null, img: "", tag: "vit. D", icon: "sun", history: [85, 82, 79, 89, 79, 75, 79], status: "wait", lowest: 75 },
  { id: "p3", name: "Halteres ajustáveis 24kg", price: 989, was: 1290, img: "green", tag: "essencial", icon: "dumb", history: [1290, 1290, 1190, 1090, 1090, 989, 989], status: "deal", lowest: 989 },
  { id: "p4", name: "Castanha-do-pará crua · 250g", price: 38, was: null, img: "cream", tag: "orgânico", icon: "house", history: [35, 36, 38, 38, 39, 42, 38], status: "high", lowest: 32 },
  { id: "p5", name: "Creatina monohidratada 300g", price: 89, was: 109, img: "gold", tag: "performance", icon: "atom", history: [109, 105, 99, 99, 89, 95, 89], status: "deal", lowest: 85 },
  { id: "p6", name: "Tênis treino — modelo 03", price: 449, was: 599, img: "", tag: "treino", icon: "shoe", history: [599, 580, 549, 499, 449, 449, 449], status: "deal", lowest: 429 },
];

const INITIAL_SHOPPING = [
  { name: "Brócolis", qty: "2 maços" }, { name: "Frango (peito)", qty: "1,2 kg" },
  { name: "Salmão fresco", qty: "600g" }, { name: "Arroz integral", qty: "2kg" },
  { name: "Batata-doce", qty: "1,5kg" }, { name: "Iogurte natural", qty: "6un" },
  { name: "Castanha-do-pará", qty: "200g" }, { name: "Banana", qty: "1 cacho" },
  { name: "Ovos caipira", qty: "30un" }, { name: "Tapioca", qty: "500g" },
  { name: "Café em grão", qty: "500g" }, { name: "Limão", qty: "1kg" },
];

// Data state branches
function branchData(dataState) {
  if (dataState === "day1") {
    return {
      pillars: { saude: 0, comida: 0, treino: 0 },
      vitals: { bpm: null, sleep: null, steps: 0, weight: null },
      mealsDone: 0,
      streak: 0,
    };
  }
  if (dataState === "badday") {
    return {
      pillars: { saude: 64, comida: 25, treino: 12 },
      vitals: { bpm: 72, sleep: "5h08", steps: 2840, weight: 78.6 },
      mealsDone: 1,
      streak: 4,
      flag: "Sono curto detectado. Maestro ajustou seu dia.",
    };
  }
  return {
    pillars: { saude: 78, comida: 50, treino: 25 },
    vitals: { bpm: 64, sleep: "7h12", steps: 6234, weight: 78.4 },
    mealsDone: 2,
    streak: 23,
  };
}

// ── App-wide store (React context) ─────────────────────
const AppCtx = createContext(null);
const useApp = () => useContext(AppCtx);

function AppProvider({ children, tweaks, setTweak }) {
  const [tab, setTab] = useState("home");
  const [meals, setMeals] = useState(INITIAL_MEALS);
  const [exercises, setExercises] = useState(INITIAL_EXERCISES);
  const [products] = useState(INITIAL_PRODUCTS);
  const [watching, setWatching] = useState(new Set(["p1", "p5"]));
  const [shopping] = useState(INITIAL_SHOPPING);
  const [maestroOpen, setMaestroOpen] = useState(false);
  const [maestroContext, setMaestroContext] = useState(null);
  const [examsLoaded, setExamsLoaded] = useState(true);
  const [partners, setPartners] = useState({ ifood: false, "99": false, rappi: false });
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [checkinOpen, setCheckinOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [recipeStates, setRecipeStates] = useState({});
  const [mealFeedback, setMealFeedback] = useState({}); // { mealId: { liked: bool, tags: [], note: "" } }
  const [planView, setPlanView] = useState("today"); // today | week | month
  const [filters, setFilters] = useState({ "+ proteína": true, "− açúcar": true, "refeições rápidas": false, "sem lactose": false });
  const [storeFilter, setStoreFilter] = useState("Tudo");
  const [toast, setToast] = useState(null);

  const branch = useMemo(() => branchData(tweaks.dataState), [tweaks.dataState]);
  const tone = MAESTRO_TONES[tweaks.maestroTone] || MAESTRO_TONES.concierge;

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }, []);

  const toggleMeal = (id) => {
    setMeals(ms => ms.map(m => m.id === id ? { ...m, done: !m.done } : m));
  };
  const toggleWatch = (id) => {
    setWatching(s => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id); else n.add(id);
      return n;
    });
  };
  const openMaestro = (ctx = null) => { setMaestroContext(ctx); setMaestroOpen(true); };
  const closeMaestro = () => setMaestroOpen(false);

  const value = {
    tab, setTab,
    tweaks, setTweak, tone, branch,
    meals, toggleMeal,
    exercises, setExercises,
    products, watching, toggleWatch,
    shopping,
    maestroOpen, openMaestro, closeMaestro, maestroContext,
    examsLoaded, setExamsLoaded,
    partners, setPartners,
    activeWorkout, setActiveWorkout,
    checkinOpen, setCheckinOpen,
    bookingOpen, setBookingOpen,
    cartOpen, setCartOpen,
    recipeStates, setRecipeStates,
    mealFeedback, setMealFeedback,
    planView, setPlanView,
    filters, setFilters,
    storeFilter, setStoreFilter,
    showToast, toast,
    profile: PROFILE,
  };
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

Object.assign(window, { AppProvider, AppCtx, useApp, MAESTRO_TONES, TWEAK_DEFAULTS, INITIAL_EXAMS_OCR });
