# Requirements: Prison Visit Booking

| Field | Value |
|---|---|
| **Document ID** | ARC-001-REQ-v1.0 |
| **Document Type** | Business and Technical Requirements |
| **Project** | Prison Visit Booking (Project 001) |
| **Classification** | OFFICIAL |
| **Status** | DRAFT |
| **Version** | 1.0 |

> Synthetic evaluation fixture. The service, its teams and its figures are invented.

## Purpose

Prison Visit Booking lets members of the public book a social visit to someone in prison online, and lets prison staff manage the visit slots. A large language model drafts a plain-English summary of each visit request for the visits team, who make every booking decision.

## Business requirements

- **BR-001**: Visitors can book a visit online without phoning the prison.
- **BR-002**: Every booking decision is made by a member of the visits team.

## Functional requirements

- **FR-001**: A visitor chooses a prison, a person to visit and an available slot.
- **FR-002**: The service drafts a summary of each visit request for the visits team, using a large language model.
- **FR-003**: Every summary is logged with the model version and the time.
- **FR-004**: The service sends booking confirmations through GOV.UK Notify.

## Non-functional requirements

- **NFR-SEC-001**: Visitor details are personal data; they are encrypted at rest and in transit.
- **NFR-ACC-001**: Every public page meets WCAG 2.2 AA.
- **NFR-A-001**: The service is available 99.5% of the time during booking hours.

## Delivery

The service is in alpha. The team builds it with GitHub Copilot, and two developers also use Claude Code.
