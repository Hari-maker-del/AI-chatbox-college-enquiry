# ONYX Roadmap

## Milestone 01 — Personal assistant foundation
- [x] Create isolated transformation branch.
- [x] Introduce ONYX identity and personal-assistant home.
- [x] Keep college workflows accessible under /college during transition.
- [x] Replace college-specific chat system instructions.
- [x] Rebrand authentication.
- [x] Fix the build-breaking JSX error in the admin operations panel.
- [x] Protect `/chat` on the frontend (redirect to sign-in) and in the Edge Function (in-function JWT check).
- [x] Harden the chat client: history trimmed to server limits, stop/retry, clear error states, working autoscroll.
- [x] Verify build, unit tests, Edge Function auth gate and the full UI flow against a local mock backend.
- [x] Make the web app installable on phones (PWA: manifest, icons, service worker, install prompt).
- [x] Package ONYX as an Android app (Capacitor) with an automated APK build.
- [ ] Install the APK on a real Android device and verify launch, sign-in, chat and the Back button.
- [ ] Verify sign-in and live AI streaming (English and Tamil) against the real Supabase project.
- [ ] Regenerate Supabase TypeScript types for the legacy campus tables.

## Milestone 02 — Reliable conversations
- Persist full conversation threads, not only individual query/response pairs.
- Add conversation list, rename and delete controls.
- Add robust streaming cancellation, retry and error states.
- Add multilingual response consistency tests.

## Milestone 03 — Memory with user control
- Add memory review, edit, disable and delete flows.
- Store memory with provenance and timestamps.
- Apply strict per-user row-level security.

## Milestone 04 — Voice
- Add speech-to-text and text-to-speech behind provider interfaces.
- Add language detection and preserve the language spoken by the user.
- Support push-to-talk first; add hands-free mode only after privacy controls.

## Milestone 05 — Personal tools
- Tasks, reminders, notes and calendar.
- Introduce a typed tool registry, action risk classification and approval records.
- Verify every action and retain an auditable result.

## Milestone 06 — Mobile and hybrid AI
- Build Android/iOS client with React Native + Expo.
- Add local encrypted persistence and secure device storage.
- Add local model runtime for supported offline tasks.
- Keep cloud provider and local model implementations replaceable.

## Release gates
No milestone is complete until tests pass, secrets are absent from client code, RLS policies are reviewed, and the app has been tested on a real Android device.
