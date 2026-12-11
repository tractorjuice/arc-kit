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

GitHub Actions runs on every change. It checks linting and formatting, then runs the unit tests.

## Source control

From the next sprint, the team will protect the main branch, so that every change needs an approved pull request and a passing pipeline.

## Dependencies

The delivery partner runs Renovate and software composition analysis for all its services from its own repository, `dependency-runner`.
