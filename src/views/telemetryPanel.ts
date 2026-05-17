import * as vscode from "vscode";
import * as fs from "fs";
import { readTelemetry, summarizeTelemetry, getTelemetryPath } from "../framework/telemetryReader";

let panel: vscode.WebviewPanel | undefined;

export function openTelemetryDashboard(
  context: vscode.ExtensionContext,
  frameworkPath: string
): void {
  if (panel) {
    panel.reveal(vscode.ViewColumn.One);
    updatePanel(frameworkPath);
    return;
  }

  panel = vscode.window.createWebviewPanel(
    "syntranTelemetry",
    "SYNTRAN Telemetry",
    vscode.ViewColumn.One,
    { enableScripts: true, retainContextWhenHidden: true }
  );

  panel.onDidDispose(() => { panel = undefined; }, null, context.subscriptions);

  updatePanel(frameworkPath);

  const csvPath = getTelemetryPath(frameworkPath);
  const watcher = fs.watch(csvPath, () => updatePanel(frameworkPath));
  context.subscriptions.push({ dispose: () => watcher.close() });
}

function updatePanel(frameworkPath: string): void {
  if (!panel) {
    return;
  }
  const rows = readTelemetry(frameworkPath);
  const summary = summarizeTelemetry(rows);
  panel.webview.html = buildHtml(summary, rows);
}

function buildHtml(
  summary: ReturnType<typeof summarizeTelemetry>,
  rows: ReturnType<typeof readTelemetry>
): string {
  const recentRows = rows.slice(-20).reverse();

  const topCommandsHtml = summary.topCommands.length > 0
    ? summary.topCommands
        .map(
          (c) =>
            `<tr><td>${escHtml(c.command)}</td><td class="num">${c.count}</td></tr>`
        )
        .join("")
    : `<tr><td colspan="2" class="muted">No commands recorded yet</td></tr>`;

  const recentHtml = recentRows.length > 0
    ? recentRows
        .map(
          (r) =>
            `<tr><td class="muted">${escHtml(r.timestamp.substring(11, 19))}</td><td>${escHtml(r.project)}</td><td><span class="badge badge-${r.event_type.toLowerCase()}">${escHtml(r.event_type)}</span></td><td>${escHtml(r.command || "—")}</td><td class="num">${r.input_tokens || "—"}</td><td class="num">${r.output_tokens || "—"}</td></tr>`
        )
        .join("")
    : `<tr><td colspan="6" class="muted">No telemetry data yet</td></tr>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>SYNTRAN Telemetry</title>
<style>
  body { font-family: var(--vscode-font-family); font-size: 13px; color: var(--vscode-foreground); background: var(--vscode-editor-background); padding: 16px 24px; margin: 0; }
  h1 { font-size: 18px; margin: 0 0 20px; font-weight: 600; }
  h2 { font-size: 13px; font-weight: 600; margin: 24px 0 8px; text-transform: uppercase; letter-spacing: 0.05em; opacity: 0.7; }
  .kpis { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 12px; margin-bottom: 8px; }
  .kpi { background: var(--vscode-editor-inactiveSelectionBackground); border-radius: 6px; padding: 12px 16px; }
  .kpi-value { font-size: 28px; font-weight: 700; line-height: 1.1; }
  .kpi-label { font-size: 11px; opacity: 0.65; margin-top: 4px; }
  .kpi-value.accent { color: var(--vscode-activityBarBadge-background); }
  table { width: 100%; border-collapse: collapse; margin-top: 4px; }
  th { text-align: left; font-size: 11px; opacity: 0.55; font-weight: 600; padding: 4px 8px; border-bottom: 1px solid var(--vscode-panel-border); }
  td { padding: 5px 8px; border-bottom: 1px solid var(--vscode-panel-border, rgba(128,128,128,0.1)); font-size: 12px; }
  td.num { text-align: right; font-variant-numeric: tabular-nums; }
  td.muted, .muted { opacity: 0.5; font-style: italic; }
  .badge { display: inline-block; padding: 1px 6px; border-radius: 3px; font-size: 10px; font-weight: 600; }
  .badge-prompt { background: var(--vscode-badge-background); color: var(--vscode-badge-foreground); }
  .badge-command { background: #1a7340; color: #fff; }
  .badge-turn_end { background: #5c4a8a; color: #fff; }
</style>
</head>
<body>
<h1>SYNTRAN Telemetry</h1>

<h2>Key Metrics</h2>
<div class="kpis">
  <div class="kpi"><div class="kpi-value">${summary.totalSessions}</div><div class="kpi-label">Sessions</div></div>
  <div class="kpi"><div class="kpi-value">${summary.totalPrompts}</div><div class="kpi-label">Prompts</div></div>
  <div class="kpi"><div class="kpi-value">${summary.totalCommands}</div><div class="kpi-label">Commands</div></div>
  <div class="kpi"><div class="kpi-value accent">${summary.commandAdoptionRate}%</div><div class="kpi-label">Command Adoption Rate</div></div>
  <div class="kpi"><div class="kpi-value">${fmtTokens(summary.totalInputTokens)}</div><div class="kpi-label">Total Input Tokens</div></div>
  <div class="kpi"><div class="kpi-value">${fmtTokens(summary.totalOutputTokens)}</div><div class="kpi-label">Total Output Tokens</div></div>
  <div class="kpi"><div class="kpi-value">${fmtTokens(summary.avgFrameworkTokens)}</div><div class="kpi-label">Avg Framework Tokens</div></div>
</div>

<h2>Top Commands</h2>
<table>
  <thead><tr><th>Command</th><th style="text-align:right">Uses</th></tr></thead>
  <tbody>${topCommandsHtml}</tbody>
</table>

<h2>Recent Activity (last 20 events)</h2>
<table>
  <thead><tr><th>Time</th><th>Project</th><th>Event</th><th>Command</th><th style="text-align:right">In</th><th style="text-align:right">Out</th></tr></thead>
  <tbody>${recentHtml}</tbody>
</table>
</body>
</html>`;
}

function escHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtTokens(n: number): string {
  if (n === 0) { return "0"; }
  if (n >= 1000000) { return `${(n / 1000000).toFixed(1)}M`; }
  if (n >= 1000) { return `${(n / 1000).toFixed(1)}k`; }
  return String(n);
}
