# Requirements: Document Check Service

| Field | Value |
|---|---|
| **Document ID** | ARC-001-REQ-v1.0 |
| **Document Type** | Business and Technical Requirements |
| **Project** | Document Check Service (Project 001) |
| **Classification** | OFFICIAL |
| **Status** | DRAFT |
| **Version** | 1.0 |

> Synthetic evaluation fixture. The service, its teams and its figures are invented.

## Purpose

The Document Check Service lets caseworkers check whether an identity document presented with an application has been reported lost or stolen. Partner systems call the same check through an API.

## Business requirements

- **BR-001**: Caseworkers can check a document in under 30 seconds.
- **BR-002**: Partner systems can run the same check without a caseworker.

## Functional requirements

- **FR-001**: A caseworker enters a document number and nationality and sees whether the document is reported lost or stolen.
- **FR-002**: The service exposes a REST API, `POST /v1/checks`, for partner systems.
- **FR-003**: Every check is logged with the caseworker or partner, the time and the result.

## Non-functional requirements

- **NFR-A-001**: Availability of 99.9% during working hours.
- **NFR-SEC-001**: Personal data is encrypted at rest and in transit.
- **NFR-ACC-001**: The caseworker screens meet WCAG 2.2 AA.
