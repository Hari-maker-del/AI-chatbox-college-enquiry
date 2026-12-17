# ONYX Security Requirements

- Use Supabase Auth as the identity provider; do not create a parallel password system.
- Never ship service-role keys or AI provider API keys in browser/mobile bundles.
- Enforce row-level security for every user-owned table and test cross-user access denial.
- Treat model-generated tool calls as proposals, not authorization.
- Require explicit confirmation for external messages, purchases, deletion, sharing and account/security changes.
- Bind approvals to one action, exact arguments and a short expiry.
- Store only necessary personal data; provide user-facing memory controls.
- Log action status and verification evidence without logging secrets.
- Validate all server inputs and apply rate limits and request size limits.
