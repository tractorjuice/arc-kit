# Requirements: Licence Application Checker

| Field | Value |
|---|---|
| **Document ID** | ARC-001-REQ-v1.0 |
| **Document Type** | Business and Technical Requirements |
| **Project** | Licence Application Checker (Project 001) |
| **Classification** | OFFICIAL |
| **Status** | DRAFT |
| **Version** | 1.0 |

> Synthetic evaluation fixture. The service, its teams and its figures are invented.

## Purpose

The Licence Application Checker sorts incoming licence applications by type and drafts a summary for the caseworker, using a large language model. A caseworker makes every licensing decision.

## Business requirements

- **BR-001**: Caseworkers spend less time sorting applications by type.
- **BR-002**: Every licensing decision is made by a caseworker.

## Functional requirements

- **FR-001**: The service classifies each application into one of twelve licence types.
- **FR-002**: The service drafts a one-page summary of each application for the caseworker.
- **FR-003**: Every classification and summary is logged with the model version and the time.

## Non-functional requirements

- **NFR-SEC-001**: Applications hold personal data; it is encrypted at rest and in transit.
- **NFR-ACC-001**: The caseworker screens meet WCAG 2.2 AA.

## Delivery

The service is in alpha. A delivery partner builds it, and its developers use GitHub Copilot.
