# ONYX — Personal AI

## Product promise
ONYX is a private, mobile-first personal assistant that combines natural conversation with useful, permission-controlled actions.

## Core lifecycle
UNDERSTAND → THINK → PLAN → AUTHORIZE → EXECUTE → VERIFY → RESPOND

## Product principles
- Voice and text are equal first-class interaction modes.
- Mobile is the first-class product; desktop and web follow.
- Hybrid intelligence: cloud models for capable reasoning and local models for suitable private/offline tasks.
- Semi-autonomous by default: low-risk actions may run within configured permissions; important actions require explicit approval.
- The user controls memory, connected accounts, permissions and data retention.
- Never claim an action succeeded until its result has been verified.

## Capability roadmap
1. Conversation: streaming chat, context, multilingual responses and conversation history.
2. Personal memory: user-visible, editable, user-controlled facts and preferences.
3. Voice: speech input, spoken output, interruption and language continuity.
4. Personal organisation: tasks, reminders, notes and calendar.
5. Tools: research, files and connected services with scoped permissions.
6. Hybrid runtime: model routing and suitable local/offline capabilities.
7. Cross-device: Android/iOS first, then web and desktop.

## Safety model
- Read-only and reversible low-risk actions can be enabled by user settings.
- External communication, purchases, destructive changes, sharing and account/security changes require explicit confirmation.
- Confirmations describe the exact action and target, expire, and cannot be reused for a different action.
- Tool execution is logged; failures are reported honestly.
- Never expose provider secrets in the client.

## Current implementation reality
The existing repository is a React + TypeScript + Vite web application using Supabase Auth, PostgreSQL and a Supabase Edge Function for streaming AI responses. The first transformation milestone updates the product identity and general-purpose chat experience while preserving the college workflows under a legacy route. Native mobile, local AI, memory and task execution are future milestones, not yet implemented.
