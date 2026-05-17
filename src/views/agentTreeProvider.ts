import * as vscode from "vscode";
import { loadAgents, loadSkills } from "../framework/frameworkReader";

type TreeItemType = "section" | "agent" | "skill";

class SyntranTreeItem extends vscode.TreeItem {
  constructor(
    public readonly label: string,
    public readonly itemType: TreeItemType,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState,
    public readonly description?: string
  ) {
    super(label, collapsibleState);
    this.contextValue = itemType;
    this.tooltip = description ?? label;

    if (itemType === "agent") {
      this.iconPath = new vscode.ThemeIcon("person");
      this.command = {
        command: "syntran.launchAgent",
        title: "Launch Agent",
        arguments: [this],
      };
    } else if (itemType === "skill") {
      this.iconPath = new vscode.ThemeIcon("play");
      this.command = {
        command: "syntran.copyInvocation",
        title: "Copy Invocation",
        arguments: [this],
      };
    } else {
      this.iconPath = new vscode.ThemeIcon("folder");
    }

    if (description) {
      this.description = description;
    }
  }
}

export class AgentTreeProvider
  implements vscode.TreeDataProvider<SyntranTreeItem>
{
  private _onDidChangeTreeData = new vscode.EventEmitter<
    SyntranTreeItem | undefined
  >();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  constructor(
    private frameworkPath: string,
    private context: vscode.ExtensionContext
  ) {}

  refresh(): void {
    this._onDidChangeTreeData.fire(undefined);
  }

  getTreeItem(element: SyntranTreeItem): vscode.TreeItem {
    return element;
  }

  getChildren(element?: SyntranTreeItem): SyntranTreeItem[] {
    if (!element) {
      return [
        new SyntranTreeItem("Agents", "section", vscode.TreeItemCollapsibleState.Expanded),
        new SyntranTreeItem("Skills", "section", vscode.TreeItemCollapsibleState.Expanded),
      ];
    }

    if (element.label === "Agents") {
      return loadAgents(this.frameworkPath).map(
        (a) =>
          new SyntranTreeItem(
            a.name,
            "agent",
            vscode.TreeItemCollapsibleState.None,
            a.purpose
          )
      );
    }

    if (element.label === "Skills") {
      return loadSkills(this.frameworkPath).map(
        (s) =>
          new SyntranTreeItem(
            s.name,
            "skill",
            vscode.TreeItemCollapsibleState.None,
            s.purpose
          )
      );
    }

    return [];
  }
}
