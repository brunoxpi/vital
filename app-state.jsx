// ── App context — state + tweaks + data ────────────────
const { createContext, useContext, useState, useEffect, useRef } = React;

const AppCtx = createContext(null);
const useApp = () => useContext(AppCtx);

// Tweaks (persisted via host)
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "dataState": "regular",
  "showBriefing": true,
  "tone": "coach",
  "density": "comfy",
  "accent": "plasma"
}/*EDITMODE-END*/;

// Data fixtures
const DATA = {
  profile: { name: "Bruno", initial: "BR", goal: "Performance · Trail run" },
  vitals: { bpm: 64, sleep: "7h12", weight: 81.4, steps: 6234, hrv: 58, recovery: 78 },
  brief: {
    regular: {
      headline: "Sono <em>+12%</em> melhor que sua média. Te empurrei pra um treino mais pesado e troquei o almoço por mais carbo.",
      actions: [
        { label: "Ver plano de hoje", primary: true, go: "tab:home" },
        { label: "Por quê?", go: "maestro" },
      ],
    },
    badday: {
      headline: "Você dormiu <em>5h08</em>. Cortei 20% do treino e troquei o almoço por algo anti-inflamatório.",
      actions: [
        { label: "Aceitar ajuste", primary: true, go: "accept" },
        { label: "Manter original", go: "keep" },
      ],
    },
    day1: {
      headline: "Bom te conhecer. Solte um exame ou diga seu objetivo — em <em>4 minutos</em> seu app fica completo.",
      actions: [
        { label: "Soltar exame", primary: true, go: "tab:saude" },
        { label: "Conversar", go: "maestro" },
      ],
    },
  },
  meals: [
    { id: 1, time: "07:00", name: "Café da manhã", dish: "Tapioca com ovos e abacate", kcal: 420, protein: 22, done: true },
    { id: 2, time: "10:00", name: "Snack", dish: "Iogurte natural com castanhas", kcal: 180, protein: 14, done: true },
    { id: 3, time: "12:30", name: "Almoço", dish: "Frango grelhado, arroz integral, brócolis", kcal: 520, protein: 42, done: false, next: true },
    { id: 4, time: "16:00", name: "Pré-treino", dish: "Whey + banana + pasta de amendoim", kcal: 280, protein: 32, done: false },
    { id: 5, time: "19:30", name: "Jantar", dish: "Salmão com batata-doce e legumes", kcal: 540, protein: 38, done: false },
  ],
  exercises: [
    { name: "Supino reto · halteres", sets: 4, reps: 10, rest: 90, kg: "22kg" },
    { name: "Inclinado · barra", sets: 3, reps: 8, rest: 90, kg: "40kg" },
    { name: "Crucifixo · cabos", sets: 3, reps: 12, rest: 60, kg: "12kg" },
    { name: "Tríceps testa", sets: 3, reps: 10, rest: 60, kg: "18kg" },
    { name: "Tríceps corda", sets: 3, reps: 12, rest: 45, kg: "22kg" },
  ],
  exams: [
    { id: 1, name: "Vitamina D", val: "22", unit: "ng/mL", ref: "30–60", status: "warn" },
    { id: 2, name: "Triglicérides", val: "162", unit: "mg/dL", ref: "<150", status: "warn" },
    { id: 3, name: "Hemoglobina", val: "15.2", unit: "g/dL", ref: "13–17", status: "ok" },
    { id: 4, name: "TSH", val: "2.1", unit: "mUI/L", ref: "0.4–4.0", status: "ok" },
    { id: 5, name: "LDL", val: "118", unit: "mg/dL", ref: "<130", status: "ok" },
    { id: 6, name: "Glicemia jejum", val: "92", unit: "mg/dL", ref: "70–99", status: "ok" },
  ],
  shopping: [
    { name: "Frango peito", qty: "1.2kg" }, { name: "Arroz integral", qty: "1kg" },
    { name: "Brócolis", qty: "2 maços" }, { name: "Salmão", qty: "600g" },
    { name: "Batata-doce", qty: "1.5kg" }, { name: "Ovos", qty: "30 un" },
    { name: "Iogurte natural", qty: "1L" }, { name: "Whey isolado", qty: "1 un" },
    { name: "Castanhas mix", qty: "300g" }, { name: "Tapioca", qty: "500g" },
    { name: "Abacate", qty: "3 un" }, { name: "Banana", qty: "1 dúzia" },
  ],
  products: [
    { id: 1, name: "Whey isolado · 1.8kg", price: "169", was: "219", badge: "−23%" },
    { id: 2, name: "Creatina monohidratada · 300g", price: "89", was: null, badge: null },
    { id: 3, name: "Halteres ajustáveis · par", price: "1.290", was: "1.490", badge: "Watcher" },
    { id: 4, name: "Smartwatch · Garmin Forerunner", price: "2.450", was: null, badge: null },
  ],
};

const TONES = {
  coach: { name: "Maestro", greeting: "Vamos fazer o seu dia render.", voice: "direto, técnico, treinador" },
  buddy: { name: "Vital", greeting: "E aí. Tô aqui pra te ajudar.", voice: "casual, parceiro" },
  doctor: { name: "Dr. Vital", greeting: "Bom dia. Vou te orientar.", voice: "formal, clínico" },
};

function AppProvider({ children }) {
  const [tweaks, setTweaks] = useState(TWEAK_DEFAULTS);
  const setTweak = (keyOrEdits, val) => {
    const edits = typeof keyOrEdits === 'object' && keyOrEdits !== null
      ? keyOrEdits : { [keyOrEdits]: val };
    setTweaks(prev => ({ ...prev, ...edits }));
    window.parent.postMessage({ type: '__edit_mode_set_keys', edits }, '*');
  };

  const [tab, setTab] = useState("home");
  const [meals, setMeals] = useState(DATA.meals);
  const [maestroOpen, setMaestroOpen] = useState(false);
  const [maestroSeed, setMaestroSeed] = useState(null);
  const [checkinOpen, setCheckinOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [examUploadOpen, setExamUploadOpen] = useState(false);
  const [boostOpen, setBoostOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (text) => {
    setToast(text);
    setTimeout(() => setToast(null), 2800);
  };

  const openMaestro = (seed) => {
    setMaestroSeed(seed || null);
    setMaestroOpen(true);
  };
  const closeMaestro = () => setMaestroOpen(false);

  const toggleMeal = (id) => {
    setMeals(arr => arr.map(m => m.id === id ? { ...m, done: !m.done } : m));
  };

  const tone = TONES[tweaks.tone] || TONES.coach;

  const value = {
    tweaks, setTweak,
    profile: DATA.profile,
    vitals: DATA.vitals,
    brief: DATA.brief[tweaks.dataState] || DATA.brief.regular,
    meals, setMeals, toggleMeal,
    exercises: DATA.exercises,
    exams: DATA.exams,
    shopping: DATA.shopping,
    products: DATA.products,
    tone,
    tab, setTab,
    maestroOpen, openMaestro, closeMaestro, maestroSeed,
    checkinOpen, setCheckinOpen,
    bookingOpen, setBookingOpen,
    cartOpen, setCartOpen,
    examUploadOpen, setExamUploadOpen,
    boostOpen, setBoostOpen,
    showToast,
  };

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

window.AppCtx = AppCtx;
window.useApp = useApp;
window.AppProvider = AppProvider;
window.TONES = TONES;
