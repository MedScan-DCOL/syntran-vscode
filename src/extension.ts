import * as vscode from "vscode";
import { AgentTreeProvider } from "./views/agentTreeProvider";
import { ProjectTreeProvider } from "./views/projectTreeProvider";
import { setupWizard } from "./commands/setupWizard";
import { newProjectWizard } from "./commands/newProjectWizard";
import { openTelemetryDashboard } from "./views/telemetryPanel";
import { buildInvocation } from "./framework/invocationBuilder";
import { resolveFrameworkPath } from "./utils/fileUtils";

export function activate(context: vscode.ExtensionContext): void {
  const frameworkPath = resolveFrameworkPath(context);

  const agentProvider = new AgentTreeProvider(frameworkPath, context);
  const projectProvider = new ProjectTreeProvider(frameworkPath);

  vscode.window.registerTreeDataProvider("syntranAgents", agentProvider);
  vscode.window.registerTreeDataProvider("syntranProjects", projectProvider);

  context.subscriptions.push(
    vscode.commands.registerCommand("syntran.setup", () =>
      setupWizard(context)
    ),

    vscode.commands.registerCommand("syntran.openDashboard", () =>
      openTelemetryDashboard(context, frameworkPath)
    ),

    vscode.commands.registerCommand("syntran.newProject", () =>
      newProjectWizard(frameworkPath)
    ),

    vscode.commands.registerCommand(
      "syntran.launchAgent",
      async (item?: { label: string; contextValue: string }) => {
        const invocation = await buildInvocation(frameworkPath, item);
        if (invocation) {
          await vscode.env.clipboard.writeText(invocation);
          vscode.window.showInformationMessage(
            "Invocation copied to clipboard — paste it into Claude Code chat."
          );
        }
      }
    ),

    vscode.commands.registerCommand(
      "syntran.copyInvocation",
      async (item?: { label: string; contextValue: string }) => {
        const invocation = await buildInvocation(frameworkPath, item);
        if (invocation) {
          await vscode.env.clipboard.writeText(invocation);
          vscode.window.showInformationMessage(
            "Invocation copied to clipboard — paste it into Claude Code chat."
          );
        }
      }
    ),

    vscode.commands.registerCommand("syntran.refreshAgents", () =>
      agentProvider.refresh()
    ),

    vscode.commands.registerCommand("syntran.refreshProjects", () =>
      projectProvider.refresh()
    )
  );
}

export function deactivate(): void {}
