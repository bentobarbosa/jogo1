"""Etapa 5 — E-mail pelo app Mail.

Gmail: adicione a conta Google em Ajustes do Sistema > Contas de Internet
(marque "Mail"). O JARVIS lê e envia pelo app Mail, sem precisar de senha extra.
Enviar SEMPRE passa por confirmação em voz alta.
"""
from __future__ import annotations

from . import ferramenta
from .mac import applescript


def emails_texto(quantidade: int = 10, apenas_nao_lidos: bool = True) -> str:
    script = """
on run argv
    set n to (item 1 of argv) as integer
    set soNaoLidos to (item 2 of argv) is "1"
    set saida to ""
    tell application "Mail"
        if soNaoLidos then
            set msgs to (messages of inbox whose read status is false)
        else
            set msgs to messages of inbox
        end if
        set total to count of msgs
        if total < n then set n to total
        repeat with i from 1 to n
            set m to item i of msgs
            set saida to saida & "id=" & (id of m) & " | De: " & (sender of m) & " | Assunto: " & (subject of m) & " | " & ((date received of m) as string) & linefeed
        end repeat
    end tell
    return saida
end run
"""
    saida = applescript(script, str(max(1, min(50, int(quantidade)))), "1" if apenas_nao_lidos else "0",
                        timeout=120)
    return saida or ("Nenhum e-mail não lido." if apenas_nao_lidos else "Caixa de entrada vazia.")


@ferramenta("Lista os e-mails mais recentes da caixa de entrada (remetente, assunto, data, id).",
            {"quantidade": {"type": "integer", "description": "Padrão 10, máx. 50"},
             "apenas_nao_lidos": {"type": "boolean", "description": "Padrão true"}})
def ler_emails(quantidade: int = 10, apenas_nao_lidos: bool = True) -> str:
    return emails_texto(quantidade, apenas_nao_lidos)


@ferramenta("Lê o conteúdo de um e-mail pelo id (obtido em ler_emails).",
            {"id": {"type": "integer"}}, ["id"])
def ler_email(id: int) -> str:
    script = """
on run argv
    tell application "Mail"
        set m to first message of inbox whose id is ((item 1 of argv) as integer)
        set txt to content of m
        if (length of txt) > 4000 then set txt to text 1 thru 4000 of txt
        return "De: " & (sender of m) & linefeed & "Assunto: " & (subject of m) & linefeed & linefeed & txt
    end tell
end run
"""
    return applescript(script, str(int(id)), timeout=120)


@ferramenta("Cria um RASCUNHO de e-mail e abre a janela no Mail para o senhor revisar (não envia).",
            {"para": {"type": "string", "description": "Endereço de e-mail"},
             "assunto": {"type": "string"}, "corpo": {"type": "string"}},
            ["para", "assunto", "corpo"])
def rascunho_email(para: str, assunto: str, corpo: str) -> str:
    _novo_email(para, assunto, corpo, enviar=False)
    return "Rascunho aberto no Mail."


@ferramenta("ENVIA um e-mail pelo app Mail. Ação irreversível: exige confirmação.",
            {"para": {"type": "string", "description": "Endereço de e-mail"},
             "assunto": {"type": "string"}, "corpo": {"type": "string"}},
            ["para", "assunto", "corpo"], sensivel=True)
def enviar_email(para: str, assunto: str, corpo: str) -> str:
    _novo_email(para, assunto, corpo, enviar=True)
    return f"E-mail enviado para {para}."


def _novo_email(para: str, assunto: str, corpo: str, enviar: bool):
    if "@" not in para:
        raise ValueError("Preciso do endereço de e-mail completo (com @).")
    script = """
on run argv
    tell application "Mail"
        set m to make new outgoing message with properties {subject:(item 2 of argv), content:(item 3 of argv), visible:((item 4 of argv) is "0")}
        tell m to make new to recipient at end of to recipients with properties {address:(item 1 of argv)}
        if (item 4 of argv) is "1" then
            send m
        else
            activate
        end if
    end tell
end run
"""
    applescript(script, para, assunto, corpo, "1" if enviar else "0")
