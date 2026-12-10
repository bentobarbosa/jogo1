"""Etapa 4 — Calendário, Lembretes e Notas do Mac.

Google Calendar: adicione sua conta Google em Ajustes do Sistema > Contas de
Internet. Os eventos aparecem no app Calendário e o JARVIS enxerga tudo por ele.
"""
from __future__ import annotations

import html
from datetime import datetime, timedelta

from . import ferramenta
from .mac import AS_FAZER_DATA, applescript, comando, existe, ler_data, partes_data


# ------------------------------------------------------------------ Calendário
def eventos_texto(inicio: datetime, dias: int) -> str:
    fim = inicio + timedelta(days=dias)
    if existe("icalBuddy"):
        # icalBuddy (brew install ical-buddy) entende eventos repetidos; o AppleScript não.
        saida = comando("icalBuddy", "-nc", "-b", "• ", "-df", "%Y-%m-%d", "-tf", "%H:%M",
                        "-iep", "title,datetime,location",
                        f"eventsFrom:{inicio:%Y-%m-%d}", f"to:{(fim - timedelta(days=1)):%Y-%m-%d}")
        return saida or "Nenhum evento."
    script = AS_FAZER_DATA + """
on run argv
    set ini to my fazerData(item 1 of argv, item 2 of argv, item 3 of argv, 0, 0)
    set fim to ini + ((item 4 of argv) as integer) * days
    set saida to ""
    tell application "Calendar"
        repeat with c in calendars
            set nomeCal to name of c
            repeat with e in (every event of c whose start date >= ini and start date < fim)
                set saida to saida & nomeCal & " | " & (summary of e) & " | " & ((start date of e) as string) & " até " & ((end date of e) as string) & linefeed
            end repeat
        end repeat
    end tell
    return saida
end run
"""
    saida = applescript(script, str(inicio.year), str(inicio.month), str(inicio.day), str(dias), timeout=120)
    return saida or "Nenhum evento."


@ferramenta("Lista os eventos da agenda (app Calendário, inclusive Google se a conta estiver no Mac).",
            {"data_inicio": {"type": "string", "description": "AAAA-MM-DD. Padrão: hoje."},
             "dias": {"type": "integer", "description": "Quantos dias a partir da data. Padrão 1."}})
def ver_agenda(data_inicio: str | None = None, dias: int = 1) -> str:
    inicio = ler_data(data_inicio) if data_inicio else datetime.now()
    inicio = inicio.replace(hour=0, minute=0, second=0, microsecond=0)
    return eventos_texto(inicio, max(1, min(31, int(dias))))


@ferramenta("Cria um evento no Calendário.",
            {"titulo": {"type": "string"},
             "inicio": {"type": "string", "description": "AAAA-MM-DDTHH:MM"},
             "duracao_min": {"type": "integer", "description": "Padrão 60"},
             "calendario": {"type": "string", "description": "Nome do calendário (opcional)"},
             "local": {"type": "string"}},
            ["titulo", "inicio"])
def criar_evento(titulo: str, inicio: str, duracao_min: int = 60,
                 calendario: str = "", local: str = "") -> str:
    script = AS_FAZER_DATA + """
on run argv
    set ini to my fazerData(item 2 of argv, item 3 of argv, item 4 of argv, item 5 of argv, item 6 of argv)
    set fim to ini + ((item 7 of argv) as integer) * minutes
    tell application "Calendar"
        if (item 8 of argv) is "" then
            set c to first calendar whose writable is true
        else
            set c to first calendar whose name is (item 8 of argv)
        end if
        tell c to make new event with properties {summary:(item 1 of argv), start date:ini, end date:fim, location:(item 9 of argv)}
        return name of c
    end tell
end run
"""
    cal = applescript(script, titulo, *partes_data(ler_data(inicio)), str(int(duracao_min)),
                      calendario or "", local or "")
    return f"Evento '{titulo}' criado no calendário {cal}."


@ferramenta("Move (remarca) um evento existente para outro horário.",
            {"titulo": {"type": "string", "description": "Título ou parte dele"},
             "data_original": {"type": "string", "description": "Dia atual do evento, AAAA-MM-DD"},
             "novo_inicio": {"type": "string", "description": "AAAA-MM-DDTHH:MM"},
             "nova_duracao_min": {"type": "integer", "description": "Opcional; mantém a duração se omitido"}},
            ["titulo", "data_original", "novo_inicio"])
def mover_evento(titulo: str, data_original: str, novo_inicio: str, nova_duracao_min: int = 0) -> str:
    script = AS_FAZER_DATA + """
on run argv
    set t to item 1 of argv
    set ini to my fazerData(item 2 of argv, item 3 of argv, item 4 of argv, 0, 0)
    set fim to ini + 1 * days
    set novo to my fazerData(item 7 of argv, item 8 of argv, item 9 of argv, item 10 of argv, item 11 of argv)
    set durMin to (item 12 of argv) as integer
    tell application "Calendar"
        repeat with c in calendars
            set achados to (every event of c whose summary contains t and start date >= ini and start date < fim)
            if (count of achados) > 0 then
                set e to item 1 of achados
                set dur to (end date of e) - (start date of e)
                if durMin > 0 then set dur to durMin * minutes
                if novo > (start date of e) then
                    set end date of e to novo + dur
                    set start date of e to novo
                else
                    set start date of e to novo
                    set end date of e to novo + dur
                end if
                return "Movido: " & (summary of e)
            end if
        end repeat
    end tell
    return "Evento não encontrado nesse dia."
end run
"""
    orig = ler_data(data_original)
    return applescript(script, titulo, *partes_data(orig), *partes_data(ler_data(novo_inicio)),
                       str(int(nova_duracao_min or 0)), timeout=120)


# ------------------------------------------------------------------ Lembretes
@ferramenta("Cria um lembrete no app Lembretes, com data/hora opcional.",
            {"titulo": {"type": "string"},
             "quando": {"type": "string", "description": "AAAA-MM-DDTHH:MM (opcional)"},
             "lista": {"type": "string", "description": "Nome da lista (opcional)"}},
            ["titulo"])
def criar_lembrete(titulo: str, quando: str | None = None, lista: str = "") -> str:
    script = AS_FAZER_DATA + """
on run argv
    tell application "Reminders"
        if (item 8 of argv) is "" then
            set l to default list
        else
            set l to list (item 8 of argv)
        end if
        if (item 2 of argv) is "1" then
            set dt to my fazerData(item 3 of argv, item 4 of argv, item 5 of argv, item 6 of argv, item 7 of argv)
            tell l to make new reminder with properties {name:(item 1 of argv), due date:dt}
        else
            tell l to make new reminder with properties {name:(item 1 of argv)}
        end if
        return name of l
    end tell
end run
"""
    partes = partes_data(ler_data(quando)) if quando else ["0"] * 5
    nome_lista = applescript(script, titulo, "1" if quando else "0", *partes, lista or "")
    return f"Lembrete '{titulo}' criado na lista {nome_lista}."


@ferramenta("Lista os lembretes pendentes.",
            {"lista": {"type": "string", "description": "Nome da lista (opcional; padrão: todas)"}})
def listar_lembretes(lista: str = "") -> str:
    script = """
on run argv
    set saida to ""
    tell application "Reminders"
        if (item 1 of argv) is "" then
            set ls to lists
        else
            set ls to {list (item 1 of argv)}
        end if
        repeat with l in ls
            repeat with r in (reminders of l whose completed is false)
                set linha to (name of l) & " | " & (name of r)
                try
                    set d to due date of r
                    if d is not missing value then set linha to linha & " | " & (d as string)
                end try
                set saida to saida & linha & linefeed
            end repeat
        end repeat
    end tell
    return saida
end run
"""
    return applescript(script, lista or "", timeout=120) or "Nenhum lembrete pendente."


@ferramenta("Marca um lembrete como concluído.",
            {"titulo": {"type": "string", "description": "Título ou parte dele"}}, ["titulo"])
def concluir_lembrete(titulo: str) -> str:
    script = """
on run argv
    tell application "Reminders"
        set achados to (every reminder whose name contains (item 1 of argv) and completed is false)
        if (count of achados) is 0 then return "Não encontrei esse lembrete."
        set completed of item 1 of achados to true
        return "Concluído: " & (name of item 1 of achados)
    end tell
end run
"""
    return applescript(script, titulo)


# ------------------------------------------------------------------ Notas
@ferramenta("Cria uma nota no app Notas.",
            {"titulo": {"type": "string"}, "texto": {"type": "string"}}, ["titulo", "texto"])
def criar_nota(titulo: str, texto: str) -> str:
    corpo = f"<h1>{html.escape(titulo)}</h1><div>{html.escape(texto).replace(chr(10), '<br>')}</div>"
    script = """
on run argv
    tell application "Notes"
        set f to default folder of default account
        make new note at f with properties {body:(item 1 of argv)}
    end tell
end run
"""
    applescript(script, corpo)
    return f"Nota '{titulo}' criada."


@ferramenta("Procura notas no app Notas pelo título ou conteúdo e devolve um trecho.",
            {"termo": {"type": "string"}}, ["termo"])
def procurar_notas(termo: str) -> str:
    script = """
on run argv
    set q to item 1 of argv
    set saida to ""
    tell application "Notes"
        set achados to (every note whose name contains q or plaintext contains q)
        set n to count of achados
        if n > 5 then set n to 5
        repeat with i from 1 to n
            set nt to item i of achados
            set txt to plaintext of nt
            if (length of txt) > 400 then set txt to text 1 thru 400 of txt
            set saida to saida & "## " & (name of nt) & linefeed & txt & linefeed & linefeed
        end repeat
    end tell
    return saida
end run
"""
    return applescript(script, termo, timeout=120) or "Nenhuma nota encontrada."
