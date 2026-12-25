# Agent Integration Architecture (excerpt): supplier payment release

Negative fixture for `tests/plugin/test_agent_design_controls.py`: a copy of `aain-payment-release.md` in which CNT-010 passes `payments:release` to AGT-011 at A5, beyond its A3 delegation in the design, and lets its tool calls skip the policy enforcement point, and CNT-011 sets an expiry past the sender's 8 h. The checks must reject it.

## 2. Inter-Agent Contracts

| Contract ID | Source Agent | Target Agent | Interface | Protocol | SLA |
|-------------|------------|--------------|----------|----------|-----|
| CNT-010 | AGT-010 | AGT-011 | Match invoices for a payment run | Queue | < 30s |
| CNT-011 | AGT-010 | AGT-012 | Check supplier bank details | Queue | < 30s |
| CNT-012 | AGT-011 | AGT-010 | Return matched requests | Queue | < 30s |

### Authority Across Contracts

| Contract ID | Delegated Scope Passed | Sender Max Level | Receiver Max Level | Delegation Expiry | Receiver Tool Calls via PEP | Correlation ID Propagated |
|-------------|------------------------|------------------|--------------------|-------------------|-----------------------------|---------------------------|
| CNT-010 | invoices:read; suppliers:read; payments:initiate; payments:release | A5 | A5 | 1 h | No | Yes |
| CNT-011 | suppliers:read | A5 | A0 | 10 h | Yes | Yes |
| CNT-012 | None (results only) | A3 | A5 | N/A | Yes | Yes |
