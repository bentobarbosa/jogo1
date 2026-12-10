"""Etapa 10 — "Bom dia, Jarvis": junta agenda, clima, e-mails, lembretes e manchetes."""
from __future__ import annotations

from datetime import datetime

from . import ferramenta
from .agenda import eventos_texto, listar_lembretes
from .correio import emails_texto
from .web import clima_texto, noticias_texto


def _seguro(titulo: str, funcao) -> str:
    try:
        return f"## {titulo}\n{funcao()}"
    except Exception as e:  # uma parte falhar não estraga o resto
        return f"## {titulo}\n(indisponível: {e})"


@ferramenta("Reúne o resumo da manhã: agenda de hoje, clima, e-mails não lidos, lembretes e manchetes. "
            "Use quando o senhor disser 'Bom dia, Jarvis'.")
def briefing_bom_dia() -> str:
    hoje = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
    return "\n\n".join([
        _seguro("Agenda de hoje", lambda: eventos_texto(hoje, 1)),
        _seguro("Clima", lambda: clima_texto(None, 1)),
        _seguro("E-mails não lidos", lambda: emails_texto(15, True)),
        _seguro("Lembretes pendentes", lambda: listar_lembretes()),
        _seguro("Manchetes", lambda: noticias_texto(None, 5)),
    ])
