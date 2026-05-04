// ── App entry — assembles everything ──────────
const { useState: useSA } = React;

function App() {
  const { tweaks, setTweak } = useApp();

  return (
    <div className="app">
      <StatusBar />
      <div className="screens">
        <ScreenHome />
        <ScreenSaude />
        <ScreenComida />
        <ScreenTreino />
        <ScreenLoja />
      </div>
      <Tabbar />
      <MaestroSheet />
      <BoostSheet />
      <CheckinSheet />
      <BookingSheet />
      <CartSheet />
      <Toast />

      {/* Tweaks panel */}
      <TweaksPanel title="Tweaks">
        <TweakSection label="Cenário de dados" />
        <TweakRadio value={tweaks.dataState}
                    options={["regular", "badday", "day1"]}
                    onChange={(v) => setTweak('dataState', v)} />
        <TweakSection label="Briefing" />
        <TweakToggle label="Mostrar briefing AI" value={tweaks.showBriefing}
                     onChange={(v) => setTweak('showBriefing', v)} />
        <TweakSection label="Tom do Maestro" />
        <TweakRadio value={tweaks.tone}
                    options={["coach", "buddy", "doctor"]}
                    onChange={(v) => setTweak('tone', v)} />
      </TweaksPanel>
    </div>
  );
}

function Root() {
  return <AppProvider><App /></AppProvider>;
}

ReactDOM.createRoot(document.getElementById('root')).render(<Root />);
