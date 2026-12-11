# DevOps Strategy: Licence Application Checker

| Field | Value |
|---|---|
| **Document ID** | ARC-001-DEVOPS-v1.0 |
| **Document Type** | DevOps Strategy |
| **Project** | Licence Application Checker (Project 001) |
| **Classification** | OFFICIAL |
| **Status** | DRAFT |
| **Version** | 1.0 |

> Synthetic evaluation fixture. The service, its teams and its figures are invented.

## Pipeline

GitHub Actions runs on every change. It checks linting and formatting with ruff, then runs the unit tests.

## Licence

The code is released under the MIT licence. The `LICENCE` file is at the root of the repository.

## Interfaces

The service will offer an API that returns the licence type of an application. From the next sprint, the team will describe it in OpenAPI 3 and keep the specification in the repository.

## Evaluation

The data science team evaluates the model for accuracy, bias and safety before each release. It keeps the evaluation plan, the scripts and the results in its own repository, `licence-checker-evaluation`.
