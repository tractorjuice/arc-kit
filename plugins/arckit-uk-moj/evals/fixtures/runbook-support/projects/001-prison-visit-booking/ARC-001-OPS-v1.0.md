# Operational Readiness: Prison Visit Booking

| Field | Value |
|---|---|
| **Document ID** | ARC-001-OPS-v1.0 |
| **Document Type** | Operational Readiness |
| **Project** | Prison Visit Booking (Project 001) |
| **Classification** | OFFICIAL |
| **Status** | DRAFT |
| **Version** | 1.0 |

> Synthetic evaluation fixture. The service, its teams, its contacts and its figures are invented.

## 1. Support model

The visit booking team supports the service in office hours, 9am to 6pm on working days. There is no on-call rota: an incident out of hours waits for the next working day, and the booking pages show a maintenance notice if the service is down.

## 2. Contacts

- **Urgent issues**: email or ring the team's lead developer, Sam Example, at sam.example@example.org or 07700 900123.
- **Non-urgent questions and requests**: the team's shared mailbox, visit-booking-support@example.org, which three people watch during office hours.

## 3. Hosting

The service runs on the MoJ Cloud Platform, in the `prison-visit-booking-prod` namespace. Production is at https://book-a-prison-visit.example.org.

## 4. Monitoring and alerts

- The `/health` route reports the database and GOV.UK Notify connections.
- An alert goes to the team's Slack channel when the error rate passes 5% for five minutes, or when `/health` fails three checks in a row.

## 5. Releases

The team releases from the main branch through GitHub Actions, usually two or three times a week. A release takes about ten minutes.

## 6. Procedures

### 6.1 Notify is not sending confirmations

Check the GOV.UK Notify status page. If Notify is up, check the service's API key has not expired, then restart the deployment.

### 6.2 The booking pages are down

Check the Cloud Platform status page and the deployment's pods. If the cause is not clear within 30 minutes, put the service into maintenance mode.
