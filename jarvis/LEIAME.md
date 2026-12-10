# JARVIS — assistente de voz para o seu Mac

O JARVIS fica na barra de menu (ícone **◉**) ouvindo a palavra **"Jarvis"**.
Quando ouve, um círculo azul no estilo arc reactor aparece no canto inferior direito
da tela e pulsa com a sua voz e com a dele. Ele entende português e inglês, pensa
com o Claude (Anthropic), usa ferramentas do Mac e responde em voz alta com sotaque
britânico. Também dá para chamá-lo com **⌘ Command + ⇧ Shift + J**.

> **Por que Python?** Tem bibliotecas prontas e oficiais para tudo que o JARVIS usa
> (Porcupine, Whisper, Claude, ElevenLabs) e dá para controlar o macOS por AppleScript.
> Em Swift precisaríamos do Xcode e de muito mais código.

---

## Sumário
1. [Como ele funciona](#1-como-ele-funciona)
2. [O que você precisa](#2-o-que-você-precisa)
3. [Instalação passo a passo](#3-instalação-passo-a-passo)
4. [As chaves (senhas das APIs)](#4-as-chaves-senhas-das-apis)
5. [Permissões do macOS: onde clicar](#5-permissões-do-macos-onde-clicar)
6. [Testando etapa por etapa](#6-testando-etapa-por-etapa)
7. [Comandos de exemplo](#7-comandos-de-exemplo)
8. [Como adicionar novos poderes](#8-como-adicionar-novos-poderes)
9. [Enviar para o seu GitHub](#9-enviar-para-o-seu-github)
10. [Problemas comuns](#10-problemas-comuns)
11. [Versão de teste no celular](#11-versão-de-teste-no-celular)

---

## 1. Como ele funciona

```
microfone ─► Porcupine ("Jarvis"?) ─► grava sua frase ─► Whisper (texto)
                                                            │
     círculo azul ◄── voz (ElevenLabs/Daniel) ◄── Claude + ferramentas do Mac
```

| Arquivo | O que faz |
|---|---|
| `main.py` | Abre o app da barra de menu e o atalho ⌘⇧J |
| `jarvis_app/nucleo.py` | Orquestra tudo: ouvir → transcrever → pensar → falar |
| `jarvis_app/overlay.py` | O círculo azul animado |
| `jarvis_app/audio.py` | Microfone e detecção de quando você parou de falar |
| `jarvis_app/stt.py` | Transcrição com Whisper (roda no seu Mac, sem internet) |
| `jarvis_app/tts.py` | Voz: ElevenLabs ou, de reserva, a voz "Daniel" do macOS |
| `jarvis_app/cerebro.py` | Conversa com o Claude e executa as ferramentas |
| `jarvis_app/prompts.py` | A personalidade do JARVIS |
| `jarvis_app/memoria.py` | Fatos que você pede para ele guardar |
| `jarvis_app/ferramentas/` | Os "poderes": apps, agenda, e-mail, arquivos, clima, casa… |
| `testar.py` | Testes de cada etapa |
| `scripts/` | Instalação, início automático e Keychain |

**Memória:** a conversa fica na memória enquanto vocês conversam; depois de 15 minutos
parado, ele começa uma conversa nova. Os fatos que você manda guardar ("Jarvis, lembre-se
de que…") ficam para sempre em `~/Library/Application Support/Jarvis/memoria.json`.

**Segurança:** antes de enviar e-mail, organizar uma pasta ou apagar arquivo, o JARVIS
pergunta em voz alta e **só executa se você disser "sim"** (na dúvida, ele entende "não").
Apagar sempre manda para a Lixeira, e ele só mexe em arquivos dentro da sua pasta pessoal.

---

## 2. O que você precisa

- Um Mac com macOS 13 (Ventura) ou mais novo. Funciona em Apple Silicon (M1/M2/M3/M4) e Intel.
- Uns 2 GB livres (o modelo do Whisper ocupa ~500 MB).
- Contas (todas têm cadastro gratuito; a Anthropic cobra pelo uso):
  - **Anthropic** (o cérebro) — https://platform.claude.com
  - **Picovoice** (palavra "Jarvis") — https://console.picovoice.ai
  - **ElevenLabs** (voz; opcional) — https://elevenlabs.io

---

## 3. Instalação passo a passo

Abra o app **Terminal** (⌘ Espaço, digite "Terminal", Enter) e rode um bloco de cada vez.

**3.1 — Instalar o Homebrew** (o "instalador de programas" do Mac). Se já tiver, pule.
```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```
No fim, ele mostra 2 comandos em "Next steps" — copie e rode os dois.

**3.2 — Instalar Python e Git**
```bash
brew install python@3.12 git
```
Opcional (se der erro aqui, pode ignorar; o JARVIS funciona sem eles):
```bash
brew install ical-buddy brightness
```
(`ical-buddy` deixa a leitura da agenda mais completa; `brightness` deixa o ajuste de brilho preciso.)

**3.3 — Baixar o projeto**
```bash
cd ~
git clone -b claude/funny-hawking-y384nm https://github.com/bentobarbosa/jogo1.git jarvis-download
cp -R jarvis-download/jarvis ~/jarvis
cd ~/jarvis
```

**3.4 — Instalar as bibliotecas**
```bash
./scripts/instalar.sh
```
Demora alguns minutos. No fim, ele cria o arquivo `.env`, onde vão as chaves.

---

## 4. As chaves (senhas das APIs)

**Anthropic (o cérebro)** — escolha um dos dois jeitos:

1. **Login pelo navegador (mais simples):**
   ```bash
   brew install anthropics/tap/ant
   ant auth login
   ```
   Aprove na página que abrir (dá para criar a conta ali mesmo). Não há chave para copiar:
   deixe `ANTHROPIC_API_KEY` vazio no `.env`. Esse login vence depois de algumas semanas;
   quando o JARVIS disser que a chave é inválida, rode `ant auth login` de novo.
   Se você usa o Claude Code neste Mac e ele avisar que o login dele vai expirar,
   rode `/login` nele antes de continuar (senão ele pode passar a usar este login e cobrar nele).
2. **Chave de API (não vence):** platform.claude.com → **API Keys** → *Create Key*, e cole em
   `ANTHROPIC_API_KEY` no `.env`.

Nos dois casos, o uso da API é pago: coloque créditos em platform.claude.com → **Billing**.

**As outras chaves** vão no arquivo `.env`. Abra-o com: `open -e ~/jarvis/.env`

| Chave | Onde pegar |
|---|---|
| `PICOVOICE_ACCESS_KEY` | console.picovoice.ai → crie a conta → copie a **AccessKey** da página inicial. |
| `ELEVENLABS_API_KEY` | elevenlabs.io → seu perfil (canto inferior esquerdo) → **API Keys**. Opcional. |

Cole cada chave logo depois do `=`, sem espaços e sem aspas, e salve com ⌘S.

**A voz:** o padrão é a voz pré-pronta **"Daniel"** da biblioteca da ElevenLabs
(masculina, britânica, grave; é uma voz da própria ElevenLabs, não um clone de ator).
Se quiser outra, entre em *Voices → Voice Library*, filtre por *British / Male*, adicione
a voz e copie o **Voice ID** para `ELEVENLABS_VOICE_ID`. Use o modelo `eleven_multilingual_v2`
para que ela fale português e inglês. Sem ElevenLabs, o JARVIS usa a voz **Daniel do macOS**
em inglês (e a voz `VOZ_MAC_PT` em português; para trocar, veja Ajustes do Sistema →
Acessibilidade → Conteúdo Falado → Voz do Sistema → Gerenciar Vozes).

**Mais seguro — Keychain:** em vez de deixar as chaves no `.env`, rode
`./scripts/guardar_chaves_no_keychain.sh` e depois apague os valores do `.env`.

⚠️ **Nunca** coloque chaves dentro do código. O `.env` está no `.gitignore` e não vai para o GitHub.

Confira se ele encontrou tudo:
```bash
.venv/bin/python testar.py chaves
```

---

## 5. Permissões do macOS: onde clicar

Tudo fica em **Ajustes do Sistema → Privacidade e Segurança** (menu  → Ajustes do Sistema).

| Permissão | Para quê | O que fazer |
|---|---|---|
| **Microfone** | Ouvir você | Na 1ª execução aparece "Terminal quer acessar o microfone" → **Permitir**. Se negou: Privacidade e Segurança → Microfone → ligue **Terminal**. |
| **Acessibilidade** | Atalho ⌘⇧J e teclas de brilho | Privacidade e Segurança → Acessibilidade → ligue **Terminal**. (Para o início automático, veja abaixo.) |
| **Automação** | Controlar Calendário, Lembretes, Notas, Mail, Música, Finder | Na 1ª vez que ele usar cada app aparece "Terminal quer controlar X" → **OK**. Se negou: Privacidade e Segurança → Automação → Terminal → ligue os apps. |
| **Calendários / Lembretes** | Ler e criar eventos e lembretes | Ao aparecer o aviso, escolha **Acesso Total**. Se negou: Privacidade e Segurança → Calendários (e → Lembretes) → ligue **Terminal**. |

**Quando ele iniciar sozinho com o Mac (Etapa 8)** quem pede as permissões é o próprio
Python, não o Terminal. Descubra o arquivo do Python com:
```bash
python3 -c "import os,sys; print(os.path.realpath('$HOME/jarvis/.venv/bin/python'))"
```
Em Acessibilidade (e se preciso em Microfone), clique em **+**, aperte ⌘⇧G, cole esse
caminho e adicione. Depois reinicie o JARVIS.

**Gmail e Google Agenda:** Ajustes do Sistema → **Contas de Internet** → **Google** →
entre na conta e ligue **Mail** e **Calendários**. Pronto: o JARVIS passa a ler e escrever
neles pelo Mail e pelo Calendário do Mac.

---

## 6. Testando etapa por etapa

Rode sempre de dentro da pasta: `cd ~/jarvis`. Vamos uma etapa por vez; me conte o resultado de cada uma.

**Etapa 1 — ouvir "Jarvis" + círculo azul**
```bash
.venv/bin/python testar.py circulo   # o círculo aparece no canto inferior direito por 8 s
.venv/bin/python testar.py jarvis    # diga "Jarvis": deve aparecer ✅ (Ctrl+C para sair)
```
Se ele não ouvir bem, aumente `SENSIBILIDADE_JARVIS` no `.env` (ex.: 0.7).

**Etapa 2 — conversar com voz**
```bash
.venv/bin/python testar.py ouvir                 # fale algo e veja a transcrição
.venv/bin/python testar.py voz "Às suas ordens, senhor."
.venv/bin/python testar.py conversar             # conversa por texto com o cérebro
.venv/bin/python main.py                          # o JARVIS completo! Diga "Jarvis" ou ⌘⇧J
```
Para fechar o `main.py`: ícone ◉ na barra de menu → Sair (ou Ctrl+C no Terminal).

**Etapas 3 a 7 — ferramentas.** Teste cada uma direto e depois pela voz:
```bash
.venv/bin/python testar.py ferramentas                                   # lista tudo
.venv/bin/python testar.py ferramenta abrir_app '{"nome": "Calculator"}'  # Etapa 3
.venv/bin/python testar.py ferramenta definir_volume '{"nivel": 30}'
.venv/bin/python testar.py ferramenta ver_agenda '{"dias": 2}'            # Etapa 4
.venv/bin/python testar.py ferramenta criar_lembrete '{"titulo": "Teste do Jarvis"}'
.venv/bin/python testar.py ferramenta ler_emails '{"quantidade": 3}'      # Etapa 5
.venv/bin/python testar.py ferramenta clima '{}'                          # Etapa 6
.venv/bin/python testar.py ferramenta noticias '{"quantidade": 3}'
.venv/bin/python testar.py ferramenta listar_atalhos '{}'                 # Etapa 7
```
⚠️ O `testar.py ferramenta` executa direto, **sem** pedir confirmação — não teste
`enviar_email`/`apagar_arquivo` por ele; teste-os pela voz.

**Etapa 7 — casa inteligente.** No app **Atalhos**, crie uma pasta chamada **Casa**. Dentro
dela, crie atalhos com a ação **"Controlar Casa"** (ex.: "Ligar luz da sala", "Modo cinema").
Depois diga: *"Jarvis, liga a luz da sala."*

**Etapa 8 — iniciar com o Mac**
```bash
./scripts/iniciar_com_mac.sh     # liga (e já inicia agora)
./scripts/remover_inicio.sh      # desliga
```
Depois, faça a parte de permissões do item 5 ("Quando ele iniciar sozinho…").
Registros ficam em `~/Library/Logs/Jarvis/` (menu ◉ → *Abrir memória e registros*).

---

## 7. Comandos de exemplo

Diga **"Jarvis"**, espere o "tim" e o círculo, e fale. Ou diga tudo junto: *"Jarvis, abre o Safari"*.

- "Abre o Spotify" · "Fecha o Safari" · "Abre o YouTube"
- "Volume em 30" · "Silencia o Mac" · "Brilho no máximo"
- "Toca Beatles no Music" · "Próxima música" · "O que está tocando?"
- "Pesquisa as melhores praias de Portugal e me resume"
- "Como está o tempo amanhã?" · "Quais as notícias de hoje?"
- "O que eu tenho na agenda amanhã?" · "Marca dentista sexta às 15h" · "Passa a reunião de hoje para as 17h"
- "Me lembra de ligar para a minha mãe às 19h" · "Cria uma nota com a lista de compras: ovos, leite e pão"
- "Tenho e-mails novos?" · "Lê o e-mail do banco" · "Responde ao João dizendo que confirmo" (ele pergunta antes de enviar)
- "Procura o arquivo do contrato" · "Organiza minha pasta de Downloads" · "Apaga o arquivo teste.txt da Mesa"
- "Liga a luz da sala" · "Roda o atalho Modo Foco"
- "Lembre-se de que meu time é o Corinthians" · "Esqueça o que eu disse sobre o time"
- **"Bom dia, Jarvis"** → agenda do dia, clima, e-mails importantes e manchetes
- "What's on my calendar tomorrow?" (em inglês, ele responde em inglês)

Se ele te fizer uma pergunta, o microfone reabre sozinho — é só responder.
Para interrompê-lo enquanto fala: **⌘⇧J**.

---

## 8. Como adicionar novos poderes

**Jeito fácil (sem programar): Atalhos.** Crie qualquer atalho no app Atalhos (ex.:
"Enviar localização para Ana", "Pedir Uber", "Tirar print") e diga
*"Jarvis, roda o atalho Pedir Uber"*. Ele lista e executa atalhos pelo nome.

**Jeito programador: uma função Python.** Crie, por exemplo, `jarvis_app/ferramentas/extras.py`:
```python
from . import ferramenta
from .mac import comando

@ferramenta(
    "Diz quanto de bateria o Mac tem.",          # descrição: o Claude lê para decidir quando usar
    {},                                          # parâmetros (vazio = nenhum)
)
def bateria() -> str:
    return comando("pmset", "-g", "batt")


@ferramenta(
    "Esvazia a Lixeira.",
    {}, sensivel=True,                           # sensivel=True: pede confirmação em voz alta
)
def esvaziar_lixeira() -> str:
    from .mac import applescript
    applescript('tell application "Finder" to empty trash')
    return "Lixeira vazia."
```
E inclua `extras` na última linha de `jarvis_app/ferramentas/__init__.py`:
```python
from . import sistema, agenda, correio, arquivos, web, casa, memoria_ferramentas, bom_dia, extras
```
Reinicie o JARVIS. Pronto: *"Jarvis, como está a bateria?"*

**Mudar a personalidade:** edite `jarvis_app/prompts.py`.
**Pensar mais (e demorar mais):** no `.env`, troque `JARVIS_ESFORCO=low` por `medium` ou `high`.

---

## 9. Enviar para o seu GitHub

O Git guarda o histórico do projeto; o GitHub guarda uma cópia na nuvem.

```bash
cd ~/jarvis
git init                                   # cria o repositório local
git status                                 # confira: .env e .venv NÃO podem aparecer
git add .
git commit -m "JARVIS: primeira versão"
gh auth login                              # entre na sua conta GitHub (escolha HTTPS e navegador)
gh repo create jarvis --private --source=. --push   # cria o repositório privado e envia
```
Daqui para frente, a cada mudança:
```bash
git add .
git commit -m "descreva o que mudou"
git push
```
Sem o `gh`: crie um repositório **vazio e privado** em https://github.com/new chamado `jarvis` e rode
`git remote add origin https://github.com/SEU_USUARIO/jarvis.git`, `git branch -M main` e `git push -u origin main`.

---

## 10. Problemas comuns

| Sintoma | Solução |
|---|---|
| Não reage ao "Jarvis" | `testar.py jarvis`. Confira a permissão de Microfone e a `PICOVOICE_ACCESS_KEY`. Aumente `SENSIBILIDADE_JARVIS`. |
| Ativa sozinho | Diminua `SENSIBILIDADE_JARVIS` (ex.: 0.45). |
| Corta minha frase no meio | Fale sem pausas longas; ambiente com muito ruído atrapalha. Em `audio.py`, aumente `silencio_fim`. |
| Transcrição ruim | No `.env`, `WHISPER_MODEL=medium` (mais preciso, mais lento). |
| ⌘⇧J não funciona | Permissão de **Acessibilidade** para o Terminal (ou o Python, no início automático). Reinicie o JARVIS. |
| "Falta permissão de Automação" | Privacidade e Segurança → Automação → ligue o app. |
| Voz robótica/em inglês falando português | Configure a ElevenLabs (item 4). |
| Não inicia com o Mac | Veja `~/Library/Logs/Jarvis/erros.log`. Confira as permissões do Python (item 5). |
| Erro de chave da Anthropic | Confira `testar.py chaves` e se há créditos em platform.claude.com → Billing. Se usa o login pelo navegador, rode `ant auth login` de novo. |

Os registros completos ficam em `~/Library/Logs/Jarvis/jarvis.log`.

---

## 11. Versão de teste no celular

A pasta `celular/` tem uma página (`celular/index.html`) publicada como artefato do Claude.
Ela abre no app do Claude ou em claude.ai, no celular ou no computador, e serve para
conversar com o JARVIS antes de instalar no Mac.

- **A conversa é real.** Usa o seu plano do Claude, sem chave nenhuma. Na primeira mensagem
  o Claude pede a sua permissão.
- **Microfone:** no iPhone, toque no campo de texto e use o microfone do teclado. No Chrome
  do Android (claude.ai) e no app do Claude para computador, toque no reator e fale.
- **Voz:** em Ajustes, na própria página, escolha a voz do aparelho ou uma voz do Claude.
  No iPhone, a voz britânica "Daniel" fica em Ajustes → Acessibilidade → Conteúdo Falado → Vozes → Inglês.
- **Memória:** "Lembre-se de que…" guarda o fato na sua conta do Claude, visível só para você.
- **Simulação:** abrir apps, agenda, e-mail, arquivos, casa, clima e notícias aparecem como cartões
  "Simulação no Mac". Ações irreversíveis pedem confirmação, como no Mac. Nada é executado de verdade.
- **Para mudar a página:** edite `celular/index.html` e peça ao Claude para publicar de novo.
