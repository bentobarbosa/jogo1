"""Etapa 3 — apps, sites, volume, brilho e música."""
from __future__ import annotations

from . import ferramenta
from .mac import applescript, comando, existe


@ferramenta("Abre um aplicativo do Mac pelo nome (ex.: Safari, Spotify, Mensagens, Notas).",
            {"nome": {"type": "string", "description": "Nome do app como aparece em Aplicativos."}},
            ["nome"])
def abrir_app(nome: str) -> str:
    comando("open", "-a", nome)
    return f"{nome} aberto."


@ferramenta("Fecha (encerra) um aplicativo aberto.",
            {"nome": {"type": "string"}}, ["nome"])
def fechar_app(nome: str) -> str:
    applescript('on run argv\n tell application (item 1 of argv) to quit\nend run', nome)
    return f"{nome} fechado."


@ferramenta("Abre um site no navegador padrão.",
            {"url": {"type": "string", "description": "Endereço, ex.: youtube.com"}}, ["url"])
def abrir_site(url: str) -> str:
    if "://" not in url:
        url = "https://" + url
    comando("open", url)
    return f"Abri {url}."


@ferramenta("Ajusta o volume do Mac (0 a 100) ou liga/desliga o mudo.",
            {"nivel": {"type": "integer", "minimum": 0, "maximum": 100},
             "mudo": {"type": "boolean"}})
def definir_volume(nivel: int | None = None, mudo: bool | None = None) -> str:
    if mudo is not None:
        applescript(f"set volume output muted {'true' if mudo else 'false'}")
    if nivel is not None:
        nivel = max(0, min(100, int(nivel)))
        applescript(f"set volume output volume {nivel}")
    return applescript("output volume of (get volume settings)") + "% de volume."


@ferramenta("Ajusta o brilho da tela (0 a 100).",
            {"nivel": {"type": "integer", "minimum": 0, "maximum": 100}}, ["nivel"])
def definir_brilho(nivel: int) -> str:
    nivel = max(0, min(100, int(nivel)))
    if existe("brightness"):                 # brew install brightness (mais preciso)
        try:
            comando("brightness", f"{nivel / 100:.2f}")
            return f"Brilho em {nivel}%."
        except RuntimeError:
            pass                             # não funcionou neste Mac: usa as teclas
    # Plano B: aperta as teclas de brilho (precisa de permissão de Acessibilidade)
    passos = round(nivel / 100 * 16)
    applescript(
        'tell application "System Events"\n'
        '  repeat 16 times\n    key code 145\n  end repeat\n'
        f'  repeat {passos} times\n    key code 144\n  end repeat\n'
        'end tell'
    )
    return f"Brilho ajustado para cerca de {nivel}%."


@ferramenta(
    "Controla a música no Apple Music ('Music') ou no Spotify. "
    "acao: tocar, pausar, proxima, anterior, tocando_agora. "
    "Com acao=tocar e 'busca', toca uma música/artista (no Music busca na biblioteca; "
    "no Spotify abre a busca).",
    {"acao": {"type": "string", "enum": ["tocar", "pausar", "proxima", "anterior", "tocando_agora"]},
     "app": {"type": "string", "enum": ["Music", "Spotify"], "description": "Padrão: Music"},
     "busca": {"type": "string"}},
    ["acao"],
)
def controlar_musica(acao: str, app: str = "Music", busca: str | None = None) -> str:
    app = "Spotify" if str(app).lower() == "spotify" else "Music"
    if acao == "tocar" and busca:
        if app == "Spotify":
            comando("open", f"spotify:search:{busca}")
            return f"Abri a busca do Spotify por '{busca}'. Peça para tocar o primeiro resultado com o app aberto."
        script = (
            'on run argv\n set q to item 1 of argv\n tell application "Music"\n'
            '  set achados to (every track of library playlist 1 whose name contains q or artist contains q)\n'
            '  if (count of achados) is 0 then return "nada encontrado"\n'
            '  play item 1 of achados\n'
            '  return (name of current track) & " — " & (artist of current track)\n'
            ' end tell\nend run'
        )
        return "Tocando: " + applescript(script, busca)
    comandos = {"tocar": "play", "pausar": "pause", "proxima": "next track", "anterior": "previous track"}
    if acao in comandos:
        applescript(f'tell application "{app}" to {comandos[acao]}')
        return f"Feito ({acao})."
    return applescript(
        f'tell application "{app}"\n if player state is playing then\n'
        '  return (name of current track) & " — " & (artist of current track)\n'
        ' else\n  return "nada tocando"\n end if\nend tell'
    )
