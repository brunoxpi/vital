#!/bin/bash
# Combina todos os JSX e CSS em um único index.html

CSS=$(cat /c/Users/bruno/vital/styles.css)
TWEAKS=$(cat /c/Users/bruno/vital/tweaks-panel.jsx)
STATE=$(cat /c/Users/bruno/vital/src/state.jsx)
ICONS=$(cat /c/Users/bruno/vital/src/icons.jsx)
UI=$(cat /c/Users/bruno/vital/src/ui.jsx)
MAESTRO=$(cat /c/Users/bruno/vital/src/maestro.jsx)
HOME=$(cat /c/Users/bruno/vital/src/screen-home.jsx)
SAUDE=$(cat /c/Users/bruno/vital/src/screen-saude.jsx)
COMIDA=$(cat /c/Users/bruno/vital/src/screen-comida.jsx)
TREINO=$(cat /c/Users/bruno/vital/src/screen-treino.jsx)
LOJA=$(cat /c/Users/bruno/vital/src/screen-loja.jsx)
APP=$(cat /c/Users/bruno/vital/src/app.jsx)

echo "Build completo"
