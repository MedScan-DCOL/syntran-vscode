import * as vscode from "vscode";
import * as fs from "fs";
import * as path from "path";
import { writeFile } from "../utils/fileUtils";

export async function setupWizard(
  context: vscode.ExtensionContext
): Promise<void> {
  const step1 = await vscode.window.showQuickPick(
    [
      {
        label: "$(folder) Use my existing syntran_framework",
        description: "Point the extension to your local framework directory",
        value: "existing",
      },
      {
        label: "$(archive) Use the bundled framework snapshot",
        description: "Start with the snapshot included in this extension",
        value: "bundled",
      },
    ],
    { title: "SYNTRAN Setup (1/2)", placeHolder: "Where is your framework?" }
  );

  if (!step1) {
    return;
  }

  if (step1.value === "existing") {
    const folders = await vscode.window.showOpenDialog({
      canSelectFiles: false,
      canSelectFolders: true,
      canSelectMany: false,
      title: "Select syntran_framework directory",
    });

    if (!folders || folders.length === 0) {
      return;
    }

    const selectedPath = folders[0].fsPath;

    if (!fs.existsSync(path.join(selectedPath, "CLAUDE.md"))) {
      vscode.window.showWarningMessage(
        "CLAUDE.md not found in selected directory. Is this the right folder?"
      );
    }

    await vscode.workspace
      .getConfiguration("syntran")
      .update("frameworkPath", selectedPath, vscode.ConfigurationTarget.Global);

    vscode.window.showInformationMessage(
      `SYNTRAN: Framework path set to ${selectedPath}`
    );
  } else {
    await vscode.workspace
      .getConfiguration("syntran")
      .update("frameworkPath", "", vscode.ConfigurationTarget.Global);

    vscode.window.showInformationMessage(
      "SYNTRAN: Using bundled framework snapshot."
    );
  }

  const step2 = await vscode.window.showQuickPick(
    [
      { label: "$(graph) Yes — open telemetry dashboard", value: "yes" },
      { label: "$(close) No — I'm done", value: "no" },
    ],
    { title: "SYNTRAN Setup (2/2)", placeHolder: "Open the telemetry dashboard?" }
  );

  if (step2?.value === "yes") {
    vscode.commands.executeCommand("syntran.openDashboard");
  }
}
