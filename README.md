# SyntranAI AIEOS — VSCode Extension

> Governed AI engineering workflows for Claude Code, surfaced directly inside VSCode.

This extension brings the [SyntranAI AIEOS framework](https://github.com/EzperZancivar/syntran-framework) into your editor: browse agents and skills from the activity bar, build structured invocations in seconds, and watch your telemetry update in real time — without leaving VSCode.

---

## Features

### Agent & Skill Browser
A sidebar panel lists every agent and skill defined in your framework. Click any entry to launch the invocation builder.

### Invocation Builder
A guided multi-step picker (agent → skill → domains → task → constraints) assembles a correctly formatted SYNTRAN invocation and copies it to your clipboard, ready to paste into the Claude Code chat.

### Telemetry Dashboard
A live webview panel reads `telemetry/usage.csv` and displays:
- Command adoption rate (sessions using at least one skill / total sessions)
- Top commands by use count
- Total input/output token counts
- Average framework context footprint
- Recent activity log

### New Project Wizard
A 4-step wizard that scaffolds a `profile.md` under `projects/<name>/` — the same format the framework expects.

### Setup Wizard
Points the extension at your local `syntran_framework` directory, or keeps it using the bundled framework snapshot included in the extension.

---

## Usage

### First Run

1. Open the command palette (`Ctrl+Shift+P`)
2. Run `SYNTRAN: Setup Framework`
3. Choose your local framework directory or use the bundled snapshot

### Building an Invocation

1. Open the **SyntranAI** panel in the activity bar (left sidebar)
2. Click any agent or skill
3. Follow the prompts: agent → skill → domains → task → constraints
4. The invocation is copied to clipboard — paste into Claude Code chat

### Opening the Dashboard

- Command palette → `SYNTRAN: Open Telemetry Dashboard`
- Or click the graph icon in the sidebar title bar

---

## Configuration

| Setting | Default | Description |
|---|---|---|
| `syntran.frameworkPath` | `""` | Absolute path to your `syntran_framework` directory. Empty = use bundled snapshot. |
| `syntran.telemetryPath` | `""` | Absolute path to `telemetry/usage.csv`. Empty = auto-detect from `frameworkPath`. |

---

## Requirements

- VSCode 1.85+
- [Claude Code extension](https://marketplace.visualstudio.com/items?itemName=Anthropic.claude-code) (for running invocations)

No Python, no servers, no build step required to use the extension. The bundled framework snapshot works out of the box.

---

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md) for the full design breakdown.

---

## Roadmap

| Item | Status |
|---|---|
| Setup wizard | v0.1 |
| Agent/Skill browser + invocation builder | v0.1 |
| Telemetry dashboard | v0.1 |
| New Project wizard | v0.1 |
| Chart.js token usage graph | v0.2 |
| Framework auto-sync (watch for changes) | v0.2 |
| Marketplace publish | v0.3 |

---

*Owner: Leonardo Sigales · Platform: Windows-first · Runtime: Claude Code + VSCode*
