# Agent Integration Architecture (excerpt): supplier payment release

Fixture for `tests/plugin/test_agent_design_controls.py`. The contracts between the agents in `aagr-payment-release.md`: each passes an attenuated delegation, and each receiver's tool calls go through the policy enforcement point.

## 2. Inter-Agent Contracts

| Contract ID | Source Agent | Target Agent | Interface | Protocol | SLA |
|-------------|------------|--------------|----------|----------|-----|
| CNT-010 | AGT-010 | AGT-011 | Match invoices for a payment run | Queue | < 30s |
| CNT-011 | AGT-010 | AGT-012 | Check supplier bank details | Queue | < 30s |
| CNT-012 | AGT-011 | AGT-010 | Return matched requests | Queue | < 30s |

### Authority Across Contracts

| Contract ID | Delegated Scope Passed | Sender Max Level | Receiver Max Level | Delegation Expiry | Receiver Tool Calls via PEP | Correlation ID Propagated |
|-------------|------------------------|------------------|--------------------|-------------------|-----------------------------|---------------------------|
| CNT-010 | invoices:read; suppliers:read; payments:initiate | A5 | A3 | 1 h | Yes | Yes |
| CNT-011 | suppliers:read | A5 | A0 | 30 min | Yes | Yes |
| CNT-012 | None (results only) | A3 | A5 | N/A | Yes | Yes |
