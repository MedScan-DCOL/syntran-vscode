import * as fs from "fs";
import * as path from "path";
import { resolveTelemetryPath } from "../utils/fileUtils";

export interface TelemetryRow {
  session_id: string;
  timestamp: string;
  user: string;
  project: string;
  event_type: "PROMPT" | "COMMAND" | "TURN_END";
  command: string;
  input_tokens: number;
  output_tokens: number;
  framework_tokens: number;
}

export interface TelemetrySummary {
  totalSessions: number;
  totalPrompts: number;
  totalCommands: number;
  commandAdoptionRate: number;
  topCommands: { command: string; count: number }[];
  totalInputTokens: number;
  totalOutputTokens: number;
  avgFrameworkTokens: number;
}

export function readTelemetry(frameworkPath: string): TelemetryRow[] {
  const csvPath = resolveTelemetryPath(frameworkPath);
  if (!fs.existsSync(csvPath)) {
    return [];
  }

  const lines = fs.readFileSync(csvPath, "utf8").split("\n").slice(1);
  const rows: TelemetryRow[] = [];

  for (const line of lines) {
    if (!line.trim()) {
      continue;
    }
    const parts = line.split(",");
    if (parts.length < 9) {
      continue;
    }
    rows.push({
      session_id: parts[0],
      timestamp: parts[1],
      user: parts[2],
      project: parts[3],
      event_type: parts[4] as TelemetryRow["event_type"],
      command: parts[5],
      input_tokens: parseInt(parts[6]) || 0,
      output_tokens: parseInt(parts[7]) || 0,
      framework_tokens: parseInt(parts[8]) || 0,
    });
  }

  return rows;
}

export function summarizeTelemetry(rows: TelemetryRow[]): TelemetrySummary {
  const sessions = new Set(rows.map((r) => r.session_id));
  const promptSessions = new Set(
    rows.filter((r) => r.event_type === "PROMPT").map((r) => r.session_id)
  );
  const commandSessions = new Set(
    rows.filter((r) => r.event_type === "COMMAND").map((r) => r.session_id)
  );

  const commandCounts: Record<string, number> = {};
  rows
    .filter((r) => r.event_type === "COMMAND" && r.command)
    .forEach((r) => {
      commandCounts[r.command] = (commandCounts[r.command] || 0) + 1;
    });

  const topCommands = Object.entries(commandCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([command, count]) => ({ command, count }));

  const turnEndRows = rows.filter((r) => r.event_type === "TURN_END");
  const totalInput = turnEndRows.reduce((s, r) => s + r.input_tokens, 0);
  const totalOutput = turnEndRows.reduce((s, r) => s + r.output_tokens, 0);
  const fwTokens = turnEndRows.filter((r) => r.framework_tokens > 0);
  const avgFw =
    fwTokens.length > 0
      ? Math.round(
          fwTokens.reduce((s, r) => s + r.framework_tokens, 0) / fwTokens.length
        )
      : 0;

  const adoptionRate =
    promptSessions.size > 0
      ? Math.round((commandSessions.size / promptSessions.size) * 100)
      : 0;

  return {
    totalSessions: sessions.size,
    totalPrompts: rows.filter((r) => r.event_type === "PROMPT").length,
    totalCommands: rows.filter((r) => r.event_type === "COMMAND").length,
    commandAdoptionRate: adoptionRate,
    topCommands,
    totalInputTokens: totalInput,
    totalOutputTokens: totalOutput,
    avgFrameworkTokens: avgFw,
  };
}

export function getTelemetryPath(frameworkPath: string): string {
  return resolveTelemetryPath(frameworkPath);
}
