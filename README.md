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
- `/chat` — ONYX conversational interface (sign-in required; unauthenticated visitors are redirected to `/auth?redirect=/chat`)
- `/auth` — account sign-in and registration
- `/college` — preserved legacy college enquiry and student service experience
- `/admin` — existing administration route

## Local development
```bash
cp .env.example .env.local   # then fill in the two VITE_ values
npm ci
npm run dev                  # http://localhost:8080
```

`VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are the only frontend variables. Both are public by design; access is enforced by Supabase Auth, RLS and the Edge Function's JWT check.

## Install on your phone (PWA)
ONYX is an installable web app. Once it is hosted on an **HTTPS** address:
- **Android (Chrome, Edge, Samsung Internet):** open the site and tap **Install app** on the home page, or use the browser menu → *Install app* / *Add to Home screen*.
- **iPhone/iPad (Safari):** tap **Share → Add to Home Screen**.

The installed app opens full-screen at `/chat` with its own icon. The service worker (`public/sw.js`) caches only the app shell from the same origin, so the app opens without a connection. Sign-in, database and AI requests always go to the network. The service worker registers in production builds only (`npm run build` / `npm run preview`), never in `npm run dev`.

## AI backend (Supabase Edge Function `chat`)
The AI key lives only in Supabase as an Edge Function secret:
```bash
supabase link --project-ref <your-project-ref>
supabase secrets set LOVABLE_API_KEY=<your-lovable-ai-gateway-key>
supabase functions deploy chat
```
The function rejects requests without a valid Supabase user session (gateway `verify_jwt = true` plus an in-function check), validates message roles/sizes, and streams the model's reply as server-sent events.

## Verification
```bash
npx tsc --noEmit -p tsconfig.app.json   # see "Known issues"
npm run lint                            # see "Known issues"
npm test
npm run build
```

## Known issues
- `src/integrations/supabase/types.ts` predates the `campus_*` migrations, so the legacy college/admin files report TypeScript errors. Regenerate it from the live project: `supabase gen types typescript --project-id <ref> > src/integrations/supabase/types.ts`.
- `npm run lint` reports pre-existing errors in legacy college files and generated shadcn/ui components. ONYX files lint clean.
- The legacy `/college` page loads Tailwind from `cdn.tailwindcss.com` inside its embedded HTML; it needs internet access to render styled.

## Important implementation status
The current milestone rebrands the web experience and changes the chat's assistant instructions. It does **not** yet implement native mobile apps, voice input/output, persistent conversation threads, long-term memory, local AI, or external action execution. Those are tracked in `docs/ONYX_ROADMAP.md`.

## Product and security documentation
- `docs/ONYX_PRODUCT_VISION.md`
- `docs/ONYX_ROADMAP.md`
- `docs/ARCHITECTURE.md`
- `docs/SECURITY.md`

Never add service-role keys or model-provider secrets to frontend code.
