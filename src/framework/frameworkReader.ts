import * as fs from "fs";
import * as path from "path";

export interface AgentDef {
  name: string;
  file: string;
  purpose: string;
}

export interface SkillDef {
  name: string;
  file: string;
  purpose: string;
}

export interface DomainDef {
  name: string;
  dir: string;
}

export interface ProjectDef {
  name: string;
  dir: string;
  stack?: string;
}

const AGENT_NAMES: AgentDef[] = [
  { name: "Architect", file: "architect.md", purpose: "Solution design, architecture review" },
  { name: "Python Engineer", file: "python-engineer.md", purpose: "Implementation, refactoring, testing" },
  { name: "Security Reviewer", file: "security-reviewer.md", purpose: "Security analysis and risk surfacing" },
  { name: "Technical Writer", file: "technical-writer.md", purpose: "Documentation drafting and content production" },
];

const SKILL_NAMES: SkillDef[] = [
  { name: "develop", file: "develop.md", purpose: "Structured feature implementation" },
  { name: "refactor", file: "refactor.md", purpose: "Safe code restructuring" },
  { name: "debug", file: "debug.md", purpose: "Systematic problem diagnosis" },
  { name: "review", file: "review.md", purpose: "Code and architecture review" },
  { name: "document", file: "document.md", purpose: "Documentation production and auditing" },
];

export function loadAgents(frameworkPath: string): AgentDef[] {
  const agentsDir = path.join(frameworkPath, "agents");
  if (!fs.existsSync(agentsDir)) {
    return AGENT_NAMES;
  }
  return AGENT_NAMES.filter((a) =>
    fs.existsSync(path.join(agentsDir, a.file))
  );
}

export function loadSkills(frameworkPath: string): SkillDef[] {
  const skillsDir = path.join(frameworkPath, "skills");
  if (!fs.existsSync(skillsDir)) {
    return SKILL_NAMES;
  }
  return SKILL_NAMES.filter((s) =>
    fs.existsSync(path.join(skillsDir, s.file))
  );
}

export function loadDomains(frameworkPath: string): DomainDef[] {
  const domainsDir = path.join(frameworkPath, "domains");
  if (!fs.existsSync(domainsDir)) {
    return [];
  }
  return fs
    .readdirSync(domainsDir)
    .filter((entry) =>
      fs.statSync(path.join(domainsDir, entry)).isDirectory()
    )
    .map((name) => ({ name, dir: path.join(domainsDir, name) }));
}

export function loadProjects(frameworkPath: string): ProjectDef[] {
  const projectsDir = path.join(frameworkPath, "projects");
  if (!fs.existsSync(projectsDir)) {
    return [];
  }
  return fs
    .readdirSync(projectsDir)
    .filter((entry) =>
      fs.statSync(path.join(projectsDir, entry)).isDirectory()
    )
    .map((name) => ({ name, dir: path.join(projectsDir, name) }));
}
