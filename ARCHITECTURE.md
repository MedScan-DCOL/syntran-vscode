# SyntranAI VSCode Extension — Architecture

## Overview

The extension wraps the SyntranAI AIEOS framework in a VSCode UI layer. It has no server, no database, and no network calls. Everything reads from the local filesystem: Markdown files for framework definitions and a CSV file for telemetry.

---

## Component Map

```
syntran-vscode/
├── src/
│   ├── extension.ts              — Activation, command registration, provider wiring
│   ├── commands/
│   │   ├── setupWizard.ts        — Framework path configuration wizard
│   │   └── newProjectWizard.ts   — Profile.md scaffolding wizard
│   ├── views/
│   │   ├── agentTreeProvider.ts  — Sidebar: Agents & Skills tree
│   │   ├── projectTreeProvider.ts— Sidebar: Projects tree
│   │   └── telemetryPanel.ts     — Webview: live telemetry dashboard
│   ├── framework/
│   │   ├── frameworkReader.ts    — Loads agent/skill/domain/project definitions from disk
│   │   ├── telemetryReader.ts    — Parses usage.csv into typed rows + summary stats
│   │   └── invocationBuilder.ts  — Multi-step QuickPick wizard → formatted invocation string
│   └── utils/
│       └── fileUtils.ts          — Path resolution, fs helpers
├── framework/                    — Bundled SYNTRAN framework snapshot (agents, skills, domains, etc.)
├── resources/
│   └── syntran-icon.svg          — Activity bar icon
└── .github/workflows/build.yml   — CI: npm ci → esbuild → vsce package → artifact upload
```

---

## Data Flow

### Invocation Builder

```
User clicks agent/skill in sidebar
  → invocationBuilder.ts
  → QuickPick: agent → skill → domains → task → constraints
  → Builds formatted string
  → vscode.env.clipboard.writeText()
  → User pastes into Claude Code chat
```

### Telemetry Dashboard

```
telemetryPanel.ts opens WebviewPanel
  → telemetryReader.ts reads usage.csv
  → summarizeTelemetry() computes KPIs
  → HTML string injected into webview
  → fs.watch() on usage.csv → re-renders on every new row
```

### Framework Path Resolution

```
fileUtils.resolveFrameworkPath()
  → Check syntran.frameworkPath setting
  → If set and exists → use it (live framework)
  → Otherwise → use context.extensionPath/framework (bundled snapshot)
```

---

## Key Design Decisions

**No language server, no process spawn.** The extension is purely a UI wrapper. It reads files and builds strings — nothing more. This keeps it stable, fast, and easy to audit.

**Clipboard as the Claude Code integration point.** VSCode extensions cannot programmatically write to the Claude Code chat input. Clipboard is the clean, supported bridge. The user pastes — explicit, intentional, and visible.

**Bundled framework snapshot.** Shipping a copy of the framework inside the extension means it works without any setup. Users who have a local `syntran_framework` can point to it for live definitions; others get the snapshot immediately.

**CSV telemetry.** The telemetry format is a plain CSV produced by PowerShell hooks in the framework. The extension reads it directly — no parsing layer, no ORM, no schema migration. If the format changes, only `telemetryReader.ts` needs updating.

**esbuild for bundling.** Single-file output (`dist/extension.js`) with tree-shaking and minification for production builds. Fast incremental rebuilds in watch mode. No webpack complexity.

---

## Extension Points

To add a new agent: add a row to `AGENT_NAMES` in `frameworkReader.ts` and drop the `.md` file in `framework/agents/`.

To add a new skill: same pattern in `SKILL_NAMES`.

To add a new telemetry KPI: compute it in `summarizeTelemetry()` in `telemetryReader.ts` and add a KPI card in `buildHtml()` in `telemetryPanel.ts`.

---

## Build

```
npm install        # install devDependencies
npm run build      # esbuild → dist/extension.js
npm run watch      # incremental rebuild
npm run package    # vsce → syntran-vscode-0.1.0.vsix
```

Install the VSIX locally:
```
code --install-extension syntran-vscode-0.1.0.vsix
```
