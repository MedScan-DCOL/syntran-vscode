# Project: Cholesteatoma Detection (GrupoIA_Y_Oido)

## Purpose

AI-assisted detection of cholesteatoma from DICOM imaging studies.
Medical imaging project operating under strict data governance.

---

## Stack

- DICOM imaging data stored on Google Drive
- MCP server: `mcp__syntran__*` tools for dataset access, manifest management, eval runs
- Python-based pipeline
- Model evaluation framework in place

---

## Key Constraints

- Patient data must be handled under pseudonymization rules
- No raw patient identifiers in logs, prompts, or documentation
- DICOM files are sensitive — treat as regulated data
- All destructive operations on the dataset require approval

---

## MCP Tools Available

| Tool                              | Purpose                                      |
|-----------------------------------|----------------------------------------------|
| `get_drive_manifest`              | List studies on Google Drive                 |
| `list_studies_on_drive`           | Browse available studies                     |
| `list_patients`                   | List patients in dataset                     |
| `get_study_metadata`              | Get metadata for a specific study            |
| `download_and_verify_studies`     | Download and verify DICOM integrity          |
| `build_master_manifest`           | Build/update the master study manifest       |
| `get_manifest_summary`            | Summarize manifest state                     |
| `query_manifest`                  | Query manifest for specific studies          |
| `list_eval_runs`                  | List model evaluation runs                   |
| `get_eval_metrics`                | Get metrics for an eval run                  |
| `compare_eval_runs`               | Compare performance across runs              |
| `get_pipeline_status`             | Check pipeline status                        |
| `get_threshold_for_sensitivity`   | Get operating threshold for a sensitivity    |
| `check_drive_connection`          | Verify Drive connectivity                    |
| `cleanup_and_reset`               | Reset pipeline state (approval required)     |

---

## Relevant Agents

- Architect Agent — for pipeline design decisions
- Python Engineer — for pipeline and eval code
- Security Reviewer — for patient data handling review

---

## Relevant Skills

- Develop — new pipeline features
- Debug — pipeline failures, DICOM processing errors
- Review — eval result analysis, model performance review

---

## Safety Notes

- `cleanup_and_reset` is a Critical action — always requires approval
- `download_and_verify_studies` modifies local state — declare scope before running
- Patient identifiers must never appear in Claude prompts or outputs
