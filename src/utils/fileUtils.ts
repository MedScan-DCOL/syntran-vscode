import * as vscode from "vscode";
import * as fs from "fs";
import * as path from "path";

export function resolveFrameworkPath(context: vscode.ExtensionContext): string {
  const configured = vscode.workspace
    .getConfiguration("syntran")
    .get<string>("frameworkPath", "");

  if (configured && fs.existsSync(configured)) {
    return configured;
  }

  const bundled = path.join(context.extensionPath, "framework");
  return bundled;
}

export function resolveTelemetryPath(frameworkPath: string): string {
  const configured = vscode.workspace
    .getConfiguration("syntran")
    .get<string>("telemetryPath", "");

  if (configured && fs.existsSync(configured)) {
    return configured;
  }

  return path.join(frameworkPath, "telemetry", "usage.csv");
}

export function readMarkdownFile(filePath: string): string {
  if (!fs.existsSync(filePath)) {
    return "";
  }
  return fs.readFileSync(filePath, "utf8");
}

export function listMarkdownFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) {
    return [];
  }
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => path.join(dir, f));
}

export function ensureDir(dirPath: string): void {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

export function writeFile(filePath: string, content: string): void {
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, content, "utf8");
}
