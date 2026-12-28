# Manuais da oficina

App para perguntar aos manuais de oficina no telemóvel. Os PDF ficam no telemóvel e nunca são enviados para aqui.

- `app.js`: a app. `indice.js`: divide o manual em procedimentos e procura neles. `glossario.js`: palavras de oficina em português, inglês e espanhol.
- `sw.js`: guarda a app para abrir sem rede. Muda o número em `VERSAO` sempre que mudares algum ficheiro.
- `pdf.*.js`, `*.wasm`: biblioteca PDF.js, da Mozilla (licença Apache 2.0).
