# Project: TRADGUR

## Purpose

Automated technical analysis of ETFs.
Generates aligned PDF reports (human reading) and JSON reports (LLM consumption)
from a single source of truth: the `ETFReport` dataclass.

---

## Location

```
C:\Users\User\Documents\TRADGUR\Version2p0\
```

Version1p0 preserved as-is. All active development on Version2p0.

---

## Stack

| Library | Purpose |
|---|---|
| yfinance | OHLCV data download |
| pandas / numpy | Time series computation |
| matplotlib | 6 chart types → PNG bytes |
| reportlab | PDF generation |
| pyyaml | Config parsing |
| Python 3.10 | Runtime |

---

## Architecture

```
load_ohlcv()
    → compute_indicators()    (MA, RSI, BB, VWAP, OBV, ATR, Pivots)
    → detect_signals()        (Golden/Death Cross, Overbought/Oversold, BB Squeeze)
    → detect_market_structure() (HH/HL/LH/LL)
    → compute_score()         (composite -6..+6, veredicto)
    → build_etf_report()      → ETFReport  ← SINGLE SOURCE OF TRUTH
    → chart_*()               → PNG bytes
    → export_json()           → JSON file
    → render_pdf()            → PDF file
```

## Key Design Rule

**Never add logic to renderers.**
`pdf_renderer.py` and `json_exporter.py` are READ-ONLY from ETFReport.
All computation lives in `analysis/`.

To add a new indicator: `etf_report.py` → `builder.py` → `pdf_renderer.py` → `json_exporter.py`

---

## How to Run

```bash
cd C:\Users\User\Documents\TRADGUR\Version2p0

# Standard run with confirmation
python main.py --config run_config.yaml

# Automated / no prompt
python main.py --config run_config.yaml --yes

# CLI tickers override
python main.py VOO QQQ GLD --start 2024-01-01

# JSON only
python main.py --config run_config.yaml --yes --no-pdf
```

---

## Tests

21 passing tests. Run with:
```bash
python -m pytest tests/ -v
```

---

## Current State (as of 2026-04-19)

- Version2p0 fully functional and tested
- Last run: VOO, QQQ, GLD (2025-01-01 to 2026-04-19)
- No open bugs

---

## Possible Next Steps (not implemented)

1. **LLM integration** — send JSON reports to Claude/Ollama and collect analysis responses
2. **Streamlit UI** — wrapper for Version2p0
3. **Scheduled runs** — daily/weekly cron
4. **More indicators** — MACD, Stochastic, Ichimoku
5. **Backtesting layer** — use signal data for backtesting

---

## Relevant Agents

- Python Engineer — implementation, new features, refactoring
- Architect Agent — before adding LLM layer or Streamlit
- Security Reviewer — before any API key or credentials handling

## Relevant Skills

- Develop — new features
- Review — before merging changes to Version2p0
- Debug — pipeline failures

## Routing Note

JSON reports contain financial analysis data — safe to send to cloud.
If reports ever include portfolio positions or account data, route to Ollama instead.
