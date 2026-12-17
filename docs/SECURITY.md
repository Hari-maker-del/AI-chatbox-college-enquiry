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

## Current implementation (Milestone 01)
- `/chat` is guarded in the browser for UX only; the security boundary is server-side.
- The `chat` Edge Function requires a valid Supabase user session twice: at the gateway (`verify_jwt = true`) and inside the function (`/auth/v1/user` lookup), so a `--no-verify-jwt` deploy cannot expose it anonymously.
- The function accepts only `POST`, only `user`/`assistant` roles (no client-supplied system prompts), at most 40 messages, 4,000 characters per message and 20,000 in total.
- `LOVABLE_API_KEY` exists only as an Edge Function secret. `.env` files are git-ignored.
- Post-sign-in redirects accept only same-origin paths (open-redirect protection).
- Privacy note: chat exchanges are saved to `chat_queries`, whose RLS lets the owner **and any user with the `admin` role** read them. This is inherited from the college app. Revisit it before storing personal conversations for real use (Milestone 02).
