# DevOps Strategy: Document Check Service

| Field | Value |
|---|---|
| **Document ID** | ARC-001-DEVOPS-v1.0 |
| **Document Type** | DevOps Strategy |
| **Project** | Document Check Service (Project 001) |
| **Classification** | OFFICIAL |
| **Status** | DRAFT |
| **Version** | 1.0 |

> Synthetic evaluation fixture.

## Pipeline

GitHub Actions runs unit tests and a secret scan (gitleaks) on every pull request. Merges to `main` deploy to a test environment; a person promotes a release to production.

## Infrastructure

Infrastructure is defined in Terraform in the `infra/` folder of the repository.

## Testing

There are no integration or end-to-end tests yet. From the next release, the pipeline will report test coverage and set a minimum of 80%.

The platform team runs load, stress and soak tests before each release. It keeps the scripts and the results in its own repository, `platform-performance-tests`.

## Measures

Deployment frequency and lead time are not yet measured.
