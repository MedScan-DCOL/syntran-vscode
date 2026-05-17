import * as vscode from "vscode";
import * as path from "path";
import { writeFile } from "../utils/fileUtils";

export async function newProjectWizard(frameworkPath: string): Promise<void> {
  const name = await vscode.window.showInputBox({
    title: "New SYNTRAN Project Profile (1/4)",
    prompt: "Project name (lowercase, no spaces)",
    placeHolder: "e.g. my-project",
    validateInput: (v) =>
      /^[a-z0-9-]+$/.test(v) ? null : "Lowercase letters, numbers, hyphens only",
  });
  if (!name) {
    return;
  }

  const purpose = await vscode.window.showInputBox({
    title: "New SYNTRAN Project Profile (2/4)",
    prompt: "One-line description of what this project does",
    placeHolder: "e.g. Automated ETF technical analysis reports",
  });
  if (!purpose) {
    return;
  }

  const stack = await vscode.window.showInputBox({
    title: "New SYNTRAN Project Profile (3/4)",
    prompt: "Primary tech stack (comma-separated)",
    placeHolder: "e.g. Python 3.11, pandas, pdfplumber, dataclasses",
  });

  const constraints = await vscode.window.showInputBox({
    title: "New SYNTRAN Project Profile (4/4)",
    prompt: "Key constraints or governance notes (optional)",
    placeHolder: "e.g. No patient data to cloud, all local inference",
  });

  const profile = buildProfile(name, purpose, stack ?? "", constraints ?? "");
  const profilePath = path.join(frameworkPath, "projects", name, "profile.md");

  writeFile(profilePath, profile);

  const openAction = "Open Profile";
  const result = await vscode.window.showInformationMessage(
    `Project profile created: projects/${name}/profile.md`,
    openAction
  );

  if (result === openAction) {
    const doc = await vscode.workspace.openTextDocument(profilePath);
    vscode.window.showTextDocument(doc);
  }
}

function buildProfile(
  name: string,
  purpose: string,
  stack: string,
  constraints: string
): string {
  const stackSection = stack
    ? `## Stack\n\n${stack
        .split(",")
        .map((s) => `- ${s.trim()}`)
        .join("\n")}`
    : "## Stack\n\n- (define your stack)";

  const constraintsSection = constraints
    ? `## Constraints\n\n${constraints}`
    : "## Constraints\n\n- (define constraints)";

  return `# ${name}

> ${purpose}

---

${stackSection}

---

${constraintsSection}

---

## Recommended Agents

- Architect — for design decisions
- Python Engineer — for implementation

## Recommended Skills

- develop — new features
- debug — problem diagnosis
- review — code review

---

## Governance Notes

This project inherits all SYNTRAN governance rules from CLAUDE.md.
`;
}
