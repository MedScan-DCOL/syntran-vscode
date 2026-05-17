import * as vscode from "vscode";
import { loadAgents, loadSkills, loadDomains } from "./frameworkReader";

interface InvocationItem {
  label: string;
  contextValue?: string;
}

export async function buildInvocation(
  frameworkPath: string,
  preselected?: InvocationItem
): Promise<string | undefined> {
  const agents = loadAgents(frameworkPath);
  const skills = loadSkills(frameworkPath);
  const domains = loadDomains(frameworkPath);

  let selectedAgent = "";
  let selectedSkill = "";
  let selectedDomains: string[] = [];

  if (preselected?.contextValue === "agent") {
    selectedAgent = preselected.label.toLowerCase().replace(/ /g, "-");
  } else if (preselected?.contextValue === "skill") {
    selectedSkill = preselected.label.toLowerCase();
  }

  if (!selectedAgent) {
    const agentPick = await vscode.window.showQuickPick(
      agents.map((a) => ({ label: a.name, description: a.purpose })),
      { title: "SYNTRAN: Select Agent", placeHolder: "Which agent should handle this task?" }
    );
    if (!agentPick) {
      return undefined;
    }
    selectedAgent = agentPick.label.toLowerCase().replace(/ /g, "-");
  }

  if (!selectedSkill) {
    const skillPick = await vscode.window.showQuickPick(
      skills.map((s) => ({ label: s.name, description: s.purpose })),
      { title: "SYNTRAN: Select Skill", placeHolder: "Which skill workflow to apply?" }
    );
    if (!skillPick) {
      return undefined;
    }
    selectedSkill = skillPick.label;
  }

  if (domains.length > 0) {
    const domainPick = await vscode.window.showQuickPick(
      [
        { label: "(none)", description: "No domain context needed" },
        ...domains.map((d) => ({ label: d.name, description: d.dir })),
      ],
      {
        title: "SYNTRAN: Select Domains (optional)",
        placeHolder: "Declare relevant domain context",
        canPickMany: true,
      }
    );
    if (domainPick) {
      selectedDomains = domainPick
        .filter((p) => p.label !== "(none)")
        .map((p) => p.label);
    }
  }

  const task = await vscode.window.showInputBox({
    title: "SYNTRAN: Task Description",
    prompt: "Describe the objective",
    placeHolder: "e.g. Write a script that calls Ollama to summarize a text file",
  });
  if (!task) {
    return undefined;
  }

  const constraints = await vscode.window.showInputBox({
    title: "SYNTRAN: Constraints (optional)",
    prompt: "List constraints, or leave blank",
    placeHolder: "e.g. Python 3.11+, no external dependencies",
  });

  const domainLine =
    selectedDomains.length > 0
      ? `Relevant domains: ${selectedDomains.join(", ")}`
      : "Relevant domains: (none)";

  const constraintLine = constraints ? `Constraints: ${constraints}` : "";

  const lines = [
    `Use ${selectedAgent}.`,
    `Apply ${selectedSkill}.`,
    domainLine,
    `Task: ${task}`,
  ];

  if (constraintLine) {
    lines.push(constraintLine);
  }

  return lines.join("\n");
}
