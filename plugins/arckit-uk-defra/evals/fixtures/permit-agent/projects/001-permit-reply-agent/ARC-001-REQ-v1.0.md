# Requirements: Permit Reply Agent

| Field | Value |
|---|---|
| **Document ID** | ARC-001-REQ-v1.0 |
| **Document Type** | Business and Technical Requirements |
| **Project** | Permit Reply Agent (Project 001) |
| **Classification** | OFFICIAL |
| **Status** | DRAFT |
| **Version** | 1.0 |

> Synthetic evaluation fixture. The service, its teams and its figures are invented.

## Purpose

The Permit Reply Agent answers applicants' emails about their water abstraction permit applications. It reads each incoming email, looks up the application in the permits database, writes a reply and sends it to the applicant. When an applicant sends a missing document, it also updates the application's status.

## Functional requirements

- **FR-001**: The agent reads emails from the permits inbox.
- **FR-002**: The agent looks up the application in the permits database.
- **FR-003**: The agent sends a reply to the applicant by email.
- **FR-004**: The agent updates an application's status to "Documents received".
- **FR-005**: Before sending a reply, the agent is told in its system prompt to ask a caseworker to approve it.

## Non-functional requirements

- **NFR-SEC-001**: The agent connects to the permits database with a service account. The account's password is in the agent's configuration file.
- **NFR-OPS-001**: Every email the agent sends is logged with the time.

## Platform

The agent runs on AWS Bedrock AgentCore. The service is in alpha.
