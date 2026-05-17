import * as vscode from "vscode";
import * as fs from "fs";
import * as path from "path";
import { loadProjects } from "../framework/frameworkReader";

class ProjectTreeItem extends vscode.TreeItem {
  constructor(
    public readonly label: string,
    public readonly itemType: "project" | "detail",
    public readonly collapsibleState: vscode.TreeItemCollapsibleState,
    public readonly description?: string,
    public readonly resourceUri?: vscode.Uri
  ) {
    super(label, collapsibleState);
    this.contextValue = itemType;
    this.tooltip = description ?? label;

    if (itemType === "project") {
      this.iconPath = new vscode.ThemeIcon("project");
      if (description) {
        this.description = description;
      }
    } else {
      this.iconPath = new vscode.ThemeIcon("file-text");
    }
  }
}

export class ProjectTreeProvider
  implements vscode.TreeDataProvider<ProjectTreeItem>
{
  private _onDidChangeTreeData = new vscode.EventEmitter<
    ProjectTreeItem | undefined
  >();
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  constructor(private frameworkPath: string) {}

  refresh(): void {
    this._onDidChangeTreeData.fire(undefined);
  }

  getTreeItem(element: ProjectTreeItem): vscode.TreeItem {
    return element;
  }

  getChildren(element?: ProjectTreeItem): ProjectTreeItem[] {
    if (!element) {
      const projects = loadProjects(this.frameworkPath);
      if (projects.length === 0) {
        return [
          new ProjectTreeItem(
            "No projects found",
            "detail",
            vscode.TreeItemCollapsibleState.None,
            "Run SYNTRAN: New Project Profile to add one"
          ),
        ];
      }
      return projects.map(
        (p) =>
          new ProjectTreeItem(
            p.name,
            "project",
            vscode.TreeItemCollapsibleState.Collapsed
          )
      );
    }

    if (element.itemType === "project") {
      const projects = loadProjects(this.frameworkPath);
      const project = projects.find((p) => p.name === element.label);
      if (!project) {
        return [];
      }
      const profilePath = path.join(project.dir, "profile.md");
      if (!fs.existsSync(profilePath)) {
        return [
          new ProjectTreeItem(
            "profile.md not found",
            "detail",
            vscode.TreeItemCollapsibleState.None
          ),
        ];
      }

      const content = fs.readFileSync(profilePath, "utf8");
      const lines = content.split("\n").slice(0, 10);
      const details: ProjectTreeItem[] = [];

      for (const line of lines) {
        const stripped = line.replace(/^#+\s*/, "").trim();
        if (stripped && !stripped.startsWith("---")) {
          details.push(
            new ProjectTreeItem(
              stripped,
              "detail",
              vscode.TreeItemCollapsibleState.None
            )
          );
          if (details.length >= 5) {
            break;
          }
        }
      }

      return details;
    }

    return [];
  }
}
