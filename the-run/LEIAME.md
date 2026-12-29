# The Run
Jogo em 3D de fugir da polícia. Funciona sem internet quando instalado na Tela de Início.

- `js/dados.js`: carros, raridades, chances do sorteio, melhorias, cartas da oficina, missões e mapas (os números ficam aqui)
- `js/modelos.js`: o desenho de cada veículo
- `js/mapa.js`: ruas, quarteirões, rio, ilhas e cores de cada mapa
- `js/fisica.js`: direção, batidas, pulos e voo
- `js/jogo.js`: polícia, poderes, moedas, oficina, pontos e câmera
- `js/telas.js`, `index.html`, `estilo.css`: menus e painel
- `js/guarda.js`: progresso salvo. `js/som.js`: sons. `js/efeitos.js`: fumaça e explosões
- `sw.js`: guarda o jogo para abrir sem internet. **A cada versão nova, mude `therun-1` para `therun-2` e assim por diante.**
- `testes/`: motorista automático (`bot.js`) e testes

Abrir no computador: `python3 -m http.server` nesta pasta e `http://localhost:8000`.
Usa Three.js (licença MIT) e as fontes Bowlby One e Barlow (licença OFL).
