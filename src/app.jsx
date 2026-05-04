// ── App root ───────────────────────────────────────────
const { useState: useSA, useEffect: useEA } = React;

function App() {
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);

  // Apply theme to body
  useEA(() => {
    document.body.dataset.theme = tweaks.theme;
    document.body.dataset.density = tweaks.density;
  }, [tweaks.theme, tweaks.density]);

  return (
    <AppProvider tweaks={tweaks} setTweak={setTweak}>
      <div className="app">
        <StatusBar />
        <main className="screens">
          <ScreenHome />
          <ScreenSaude />
          <ScreenComida />
          <ScreenTreino />
          <ScreenLoja />
        </main>
        <MaestroFAB />
        <Tabbar />
        <Toast />
        <MaestroSheet />
        <CheckinSheet />
        <BookingSheet />
        <CartSheet />
      </div>

      <TweaksPanel title="Tríade · Tweaks">
        <TweakSection label="Tema" />
        <TweakRadio label="Paleta" value={tweaks.theme}
          options={["clay", "dark", "lighter"]}
          onChange={(v) => setTweak("theme", v)} />
        <TweakRadio label="Densidade" value={tweaks.density}
          options={["comfort", "compact"]}
          onChange={(v) => setTweak("density", v)} />

        <TweakSection label="Maestro" />
        <TweakSelect label="Personalidade" value={tweaks.maestroTone}
          options={[
            { value: "concierge", label: "Concierge editorial" },
            { value: "proactive", label: "Quietly proactive" },
            { value: "coach", label: "Coach conversacional" },
            { value: "oracle", label: "Oráculo minimalista" },
          ]}
          onChange={(v) => setTweak("maestroTone", v)} />
        <TweakToggle label="Sugestão flutuante" value={tweaks.showQuietNudge}
          onChange={(v) => setTweak("showQuietNudge", v)} />

        <TweakSection label="Estado dos dados" />
        <TweakRadio label="Cenário" value={tweaks.dataState}
          options={[
            { value: "day1", label: "Dia 1" },
            { value: "day30", label: "Dia 30" },
            { value: "badday", label: "Mau dia" },
          ]}
          onChange={(v) => setTweak("dataState", v)} />

        <TweakSection label="Negócio" />
        <TweakToggle label="Watcher Pro (preço)" value={tweaks.priceWatcher}
          onChange={(v) => setTweak("priceWatcher", v)} />
      </TweaksPanel>
    </AppProvider>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
