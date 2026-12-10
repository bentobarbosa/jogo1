"""Etapa 6 — clima e notícias.

A pesquisa geral na internet é feita pela ferramenta de busca do próprio
Claude (web_search), configurada em cerebro.py. Aqui ficam clima (Open-Meteo,
grátis e sem chave) e manchetes (Google Notícias RSS, sem chave).
"""
from __future__ import annotations

import xml.etree.ElementTree as ET

import requests

from .. import config
from . import ferramenta

CODIGOS_TEMPO = {
    0: "céu limpo", 1: "predominantemente limpo", 2: "parcialmente nublado", 3: "nublado",
    45: "neblina", 48: "neblina com geada", 51: "garoa fraca", 53: "garoa", 55: "garoa forte",
    61: "chuva fraca", 63: "chuva", 65: "chuva forte", 66: "chuva congelante", 67: "chuva congelante forte",
    71: "neve fraca", 73: "neve", 75: "neve forte", 80: "pancadas de chuva fracas",
    81: "pancadas de chuva", 82: "pancadas de chuva fortes", 95: "trovoadas",
    96: "trovoadas com granizo", 99: "trovoadas fortes com granizo",
}


def clima_texto(cidade: str | None = None, dias: int = 1) -> str:
    cidade = cidade or config.CIDADE
    geo = requests.get("https://geocoding-api.open-meteo.com/v1/search",
                       params={"name": cidade, "count": 1, "language": "pt"}, timeout=10).json()
    if not geo.get("results"):
        return f"Não encontrei a cidade {cidade}."
    lugar = geo["results"][0]
    dados = requests.get("https://api.open-meteo.com/v1/forecast", params={
        "latitude": lugar["latitude"], "longitude": lugar["longitude"], "timezone": "auto",
        "current": "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m",
        "daily": "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
        "forecast_days": max(1, min(7, int(dias))),
    }, timeout=10).json()
    a = dados["current"]
    linhas = [
        f"{lugar['name']}, agora: {a['temperature_2m']:.0f}°C (sensação {a['apparent_temperature']:.0f}°C), "
        f"{CODIGOS_TEMPO.get(a['weather_code'], 'tempo indefinido')}, umidade {a['relative_humidity_2m']}%, "
        f"vento {a['wind_speed_10m']:.0f} km/h."
    ]
    d = dados["daily"]
    for i, dia in enumerate(d["time"]):
        linhas.append(
            f"{dia}: mín {d['temperature_2m_min'][i]:.0f}°C, máx {d['temperature_2m_max'][i]:.0f}°C, "
            f"{CODIGOS_TEMPO.get(d['weather_code'][i], '')}, chance de chuva {d['precipitation_probability_max'][i]}%."
        )
    return "\n".join(linhas)


def noticias_texto(tema: str | None = None, quantidade: int = 6, idioma: str = "pt") -> str:
    loc = {"hl": "pt-BR", "gl": "BR", "ceid": "BR:pt-419"} if idioma == "pt" else \
          {"hl": "en-GB", "gl": "GB", "ceid": "GB:en"}
    url = "https://news.google.com/rss/search" if tema else "https://news.google.com/rss"
    params = dict(loc, **({"q": tema} if tema else {}))
    r = requests.get(url, params=params, timeout=10, headers={"User-Agent": "Mozilla/5.0"})
    itens = ET.fromstring(r.content).findall(".//item")[: max(1, min(15, int(quantidade)))]
    return "\n".join(f"- {i.findtext('title')} ({i.findtext('pubDate')})" for i in itens) or "Sem notícias."


@ferramenta("Clima atual e previsão (até 7 dias) para uma cidade.",
            {"cidade": {"type": "string", "description": "Padrão: a cidade do senhor"},
             "dias": {"type": "integer", "description": "1 a 7"}})
def clima(cidade: str | None = None, dias: int = 1) -> str:
    return clima_texto(cidade, dias)


@ferramenta("Manchetes do dia (Google Notícias). Com 'tema', busca notícias sobre o assunto.",
            {"tema": {"type": "string"}, "quantidade": {"type": "integer"},
             "idioma": {"type": "string", "enum": ["pt", "en"]}})
def noticias(tema: str | None = None, quantidade: int = 6, idioma: str = "pt") -> str:
    return noticias_texto(tema, quantidade, idioma)
