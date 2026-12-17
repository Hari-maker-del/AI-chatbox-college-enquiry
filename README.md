# ONYX — Your Personal AI

ONYX is being transformed into a private, mobile-first personal AI assistant. Its goal is to help one person think, learn, write, research, plan and eventually execute approved tasks through voice and text.

## Current development branch
Use **`onyx-personal-assistant`** for the ONYX transformation. The original `main` branch is preserved.

## Current stack
- React + TypeScript + Vite
- Tailwind CSS and shadcn/ui
- Supabase Auth and PostgreSQL
- Supabase Edge Function for streaming AI responses

## Routes
- `/` — ONYX personal assistant home
- `/chat` — ONYX conversational interface (sign-in required for AI requests)
- `/auth` — account sign-in and registration
- `/college` — preserved legacy college enquiry and student service experience
- `/admin` — existing administration route

## Local development
```bash
npm install
npm run dev
```

## Verification
```bash
npm run lint
npm test
npm run build
```

## Important implementation status
The current milestone rebrands the web experience and changes the chat's assistant instructions. It does **not** yet implement native mobile apps, voice input/output, persistent conversation threads, long-term memory, local AI, or external action execution. Those are tracked in `docs/ONYX_ROADMAP.md`.

## Product and security documentation
- `docs/ONYX_PRODUCT_VISION.md`
- `docs/ONYX_ROADMAP.md`
- `docs/ARCHITECTURE.md`
- `docs/SECURITY.md`

Never add service-role keys or model-provider secrets to frontend code.
