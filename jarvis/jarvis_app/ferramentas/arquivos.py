"""Arquivos: procurar (Spotlight), abrir, mover, organizar e apagar (para a Lixeira)."""
from __future__ import annotations

import shutil
from pathlib import Path

from . import ferramenta
from .mac import applescript, comando

CASA = Path.home()

TIPOS = {
    "Imagens": {".jpg", ".jpeg", ".png", ".gif", ".heic", ".webp", ".svg", ".tiff"},
    "Documentos": {".pdf", ".doc", ".docx", ".pages", ".txt", ".rtf", ".md", ".odt"},
    "Planilhas": {".xls", ".xlsx", ".numbers", ".csv"},
    "Apresentações": {".ppt", ".pptx", ".key"},
    "Vídeos": {".mp4", ".mov", ".avi", ".mkv", ".m4v"},
    "Áudios": {".mp3", ".wav", ".m4a", ".aac", ".flac"},
    "Compactados": {".zip", ".rar", ".7z", ".tar", ".gz"},
    "Instaladores": {".dmg", ".pkg"},
}


def _caminho(p: str) -> Path:
    return Path(p).expanduser().resolve()


def _dentro_de_casa(p: Path):
    if p != CASA and CASA not in p.parents:
        raise PermissionError("Por segurança, só mexo em arquivos dentro da sua pasta pessoal.")


@ferramenta("Procura arquivos pelo nome (ou pelo conteúdo) usando o Spotlight.",
            {"termo": {"type": "string"},
             "pasta": {"type": "string", "description": "Limitar a uma pasta, ex.: ~/Documents"},
             "no_conteudo": {"type": "boolean", "description": "Buscar também dentro dos arquivos"}},
            ["termo"])
def procurar_arquivos(termo: str, pasta: str = "", no_conteudo: bool = False) -> str:
    args = ["mdfind"]
    if pasta:
        args += ["-onlyin", str(_caminho(pasta))]
    args += [termo] if no_conteudo else ["-name", termo]
    linhas = [l for l in comando(*args).splitlines() if "/Library/" not in l][:15]
    return "\n".join(linhas) or "Nada encontrado."


@ferramenta("Lista o conteúdo de uma pasta.",
            {"pasta": {"type": "string", "description": "Ex.: ~/Downloads"}}, ["pasta"])
def listar_pasta(pasta: str) -> str:
    p = _caminho(pasta)
    itens = sorted(p.iterdir(), key=lambda x: x.stat().st_mtime, reverse=True)[:40]
    return "\n".join(("📁 " if i.is_dir() else "") + i.name for i in itens) or "Pasta vazia."


@ferramenta("Abre um arquivo ou pasta com o app padrão.",
            {"caminho": {"type": "string"}}, ["caminho"])
def abrir_arquivo(caminho: str) -> str:
    p = _caminho(caminho)
    comando("open", str(p))
    return f"Abri {p.name}."


@ferramenta("Move ou renomeia um arquivo (não sobrescreve nada).",
            {"origem": {"type": "string"}, "destino": {"type": "string"}}, ["origem", "destino"])
def mover_arquivo(origem: str, destino: str) -> str:
    o, d = _caminho(origem), _caminho(destino)
    _dentro_de_casa(o)
    _dentro_de_casa(d)
    if d.is_dir():
        d = d / o.name
    if d.exists():
        raise FileExistsError(f"Já existe {d}; não vou sobrescrever.")
    shutil.move(str(o), str(d))
    return f"Movido para {d}."


@ferramenta("Organiza uma pasta separando os arquivos soltos em subpastas por tipo "
            "(Imagens, Documentos, Vídeos...). Exige confirmação.",
            {"pasta": {"type": "string", "description": "Padrão: ~/Downloads"}}, sensivel=True)
def organizar_pasta(pasta: str = "~/Downloads") -> str:
    base = _caminho(pasta)
    _dentro_de_casa(base)
    contagem: dict[str, int] = {}
    for item in base.iterdir():
        if not item.is_file() or item.name.startswith("."):
            continue
        grupo = next((g for g, exts in TIPOS.items() if item.suffix.lower() in exts), "Outros")
        alvo = base / grupo
        alvo.mkdir(exist_ok=True)
        destino = alvo / item.name
        n = 1
        while destino.exists():
            destino = alvo / f"{item.stem} ({n}){item.suffix}"
            n += 1
        shutil.move(str(item), str(destino))
        contagem[grupo] = contagem.get(grupo, 0) + 1
    if not contagem:
        return "Nada para organizar."
    return "Organizado: " + ", ".join(f"{n} em {g}" for g, n in contagem.items())


@ferramenta("Manda um arquivo ou pasta para a Lixeira. Exige confirmação.",
            {"caminho": {"type": "string"}}, ["caminho"], sensivel=True)
def apagar_arquivo(caminho: str) -> str:
    p = _caminho(caminho)
    _dentro_de_casa(p)
    if p == CASA or not p.exists():
        raise FileNotFoundError(f"Não encontrei {p}.")
    applescript('on run argv\n set alvo to (POSIX file (item 1 of argv)) as alias\n'
                ' tell application "Finder" to delete alvo\nend run', str(p))
    return f"{p.name} foi para a Lixeira (dá para recuperar de lá)."
