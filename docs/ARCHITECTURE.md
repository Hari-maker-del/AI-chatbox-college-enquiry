# ONYX Architecture (Target)

## Current baseline
- Frontend: React, TypeScript, Vite.
- Authentication/data: Supabase Auth and PostgreSQL with RLS.
- AI transport: Supabase Edge Function streaming responses through the configured gateway.
- Existing college service pages and data remain available at /college during migration.

## Target architecture
- Mobile client (now): the existing React app packaged for Android with Capacitor (`android/`, `capacitor.config.ts`), built into an APK by `.github/workflows/android.yml`.
- Mobile client (later, if native features demand it): React Native + Expo + TypeScript.
- Web client: existing React app initially; future Next.js only if justified.
- Backend gateway: FastAPI or Supabase Edge Functions depending on deployment and workload.
- Agent orchestrator: explicit plan/authorize/execute/verify lifecycle.
- AI providers: replaceable cloud and local adapters.
- Persistence: PostgreSQL for account data; encrypted local SQLite for device-side data.
- Voice: provider adapters for speech recognition and speech synthesis.

## Boundaries
- Client apps never contain service-role keys or model-provider secrets.
- Every user-owned row is protected by RLS.
- Model output is untrusted input; tools validate arguments and permissions independently.
- Tools receive only the minimum data required.
- Important actions require fresh, exact, user-visible approval.
- Keep the existing college feature set isolated until the user explicitly chooses to retire it.
