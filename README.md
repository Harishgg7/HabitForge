# Kairo

**The right moment is now.**

[Open Kairo](https://habitforge-sarvam.vercel.app/) · [Watch the captioned walkthrough](https://habitforge-sarvam.vercel.app/Kairo-Demo.mp4)

A daily planner and accountability companion. Track planned versus actual time, restart with a two-minute action and practise skills after an interruption.

## Try a comeback in under two minutes

1. Open Practice and choose German. Jump to the café questions and try ordering a coffee. A missed answer gives a hint.
2. After a correct answer, choose **See my progress**, then **Plan 5 minutes today**. Save the suggested question to your day.
3. Choose **I'm procrastinating** for a two-minute start. Open the question from the timer, answer it and mark the activity done. Planning alone earns no practice XP.
4. Open Progress to check your completed questions and time. Reload in the same browser to pick up where you left off.

This walkthrough works as a guest. The final segment of the video shows a previously recorded Sarvam Prism scan under the original HabitForge name. Live AI on the hosted app requires judge access.

## My Day

- On an empty day, enter one small action and select **Start 2 minutes**, or choose **Add activity** for a scheduled or repeating task. The suggested examples are editable and only enter your schedule after saving.
- Leave the start time blank for flexible work. **Find time** proposes slots around scheduled activities for review. Select a task name to edit it or use its menu to skip, restore or request help getting started.
- **I'm procrastinating** offers a two-minute start based on your obstacle and optional first step. Focus uses elapsed time and logs it to the start date. **Stop & log** leaves the task open. **Mark done** completes it. Changing logged minutes manually replaces the recorded total.
- **Day review & progress** shows seven days of completion history, energy and a private reflection. **Progress** opens My week and Skill progress. Select a day to inspect logged tasks. Guest data stays in this browser on this site under the existing HabitForge keys. Local and hosted addresses have separate storage.
- With live access, **AI plan** sends your brief and energy for a schedule proposal (one unit). Review, adjust times or remove suggestions before adding them. Voice input sends recorded audio for transcription. Recaps send counts, minutes, energy and language (two units). Do not include sensitive material in AI inputs. If the connection drops, the loaded planner and timer still work. Loading the app initially requires a reachable server.

## Guests and local accounts

Start as a guest without registration. On the Windows loopback app, **Sign in** lets you create a username and password for this PC. Use a unique password of at least 12 characters. There is no email, cloud sync or recovery service. Open your username to sign out. Finish edits and wait for saves before switching. Guests on the same browser share the guest history. Signing in never imports it or deletes it.

- Signed-in data lives in the local server's ignored SQLite file under `data/`. Passwords are salted and hashed with scrypt. The journal and practice records are not encrypted at rest. Only use this on a trusted, private PC. Protect the entire data directory.
- Sessions last up to 12 hours. Keep the tab open during a connection interruption. Unsaved account changes remain in memory and retry on reconnect. A stale revision cannot overwrite newer changes. Copy your changes before reloading after a conflict. Reload, expiry or closing the tab can lose unsaved work.
- Vercel uses guest mode. Local account access and Sarvam judge access are independent. Signing out of an account does not revoke a separate judge session.

## Run locally

- Install Node.js 22.13+ (tested on Node 24), then run `npm ci`.
- Copy `.env.example` to a private `.env` and configure `SARVAM_API_KEY` to enable live AI. Never include `.env` in a commit or deployment artifact.
- Run `npm run dev` and open `http://127.0.0.1:3000`. For production-style local use, run `npm run build` then `npm start`. On Windows, `Start-HabitForge.cmd` is also available.
- The Next.js dashboard supports locally saved DSA/German practice, streaks, XP, Exam Shield, Quick Save, and an explicitly labelled Sample Showcase. GitHub Pages hosts the older static preview. Use the Next.js app for live AI.

## Sarvam features

- Dictate + 105B: speak a goal and generate five 15-minute practice tasks.
- Saaras v4: transcribe spoken recall; Prism: assess submitted answers as solid, rusty or faded with calibrated probabilities and recall scores. Sample scans do not earn personal scan XP.
- Bulbul v3 audio refreshers: listen to preset study notes and warm-up instructions for selected topics; the scan results offer audio for rusty/faded topics only. Mayura translates the notes for Tamil, Hindi, Telugu, Kannada and Malayalam; English skips translation. Provider responses are fixture-tested; fresh live audio verification is pending. Actual clip duration varies by topic and language.
- The approved 15-second live Prism sample recording is available from the Comeback scan drawer (`public/HabitForge-Prism-15s.mp4`). It demonstrates a past live scan, not personal scoring in the browser.

## Development

- `npx tsc --noEmit` checks TypeScript.
- `npm run build` compiles the Next.js application.
- `npm test` runs provider fixtures, state tests and a local HTTP smoke test against the production build.
- `node launch.mjs --check` tests local startup. Live provider verification consumes account credits; run only with owner approval.
- Legacy files (`server.mjs`, `HabitForge.html`, `docs/`, `build-preview.mjs`, `build-hosted-preview.mjs`) are from the static prototype and are not the Next.js build workflow. The PRD/MVP describe the planned roadmap, not all shipped features.

## API routes

- `POST /api/goals/from-voice`: browser audio to Dictate and 105B.
- `POST /api/transcribe`: browser audio to Saaras.
- `POST /api/comeback/scan-turn`: track, topic and answer for one recall assessment.
- `POST /api/comeback/scan`: track and answers indexed by topic ID.
- `POST /api/comeback/refresher`: JSON `topics` (one to three known topic IDs) and `language` (en-IN, ta-IN, hi-IN, te-IN, kn-IN, ml-IN); returns text and base64 WAV audio from Sarvam.
- `GET /api/tracks`, `GET /api/status`: tracks and key configuration status.

## Deployment safety

Keep the local backend on loopback. Same-origin checks and payload caps are not sufficient authorization or global spending controls. Before enabling live provider calls on a publicly accessible deployment, implement authenticated access and durable request quotas (including a shared global limit). Do not publish credentials, private files or additional recordings. Obtain approval before deploying. GitHub Pages can only host static content; Vercel can host Next.js Route Handlers.

### Protected hosted judge access

A public Next.js deployment now fails closed for paid routes until judge access is configured. Set these server-only environment variables in Vercel:

- `SARVAM_API_KEY`: the account's existing key.
- `HF_JUDGE_CODE`: a randomly generated, private code (at least 16 characters); share only with authorized testers/judges, not on public social posts.
- `HF_SESSION_SECRET`: a separate random signing secret (at least 32 characters).
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`: a dedicated Upstash Redis database's REST configuration. The Vercel integration names KV_REST_API_URL and KV_REST_API_TOKEN also work.
- `HF_GLOBAL_UNITS` and `HF_SESSION_UNITS`: shared and per-session weighted request ceilings (defaults 60 and 15). These are request units, **not** guaranteed Sarvam credit amounts. Set conservative ceilings and monitor actual provider spend. The global counter does not expire; raise the cap deliberately after reviewing spend.

`POST /api/access` issues a signed, HttpOnly, short-lived cookie after the judge code is checked. Every paid route atomically reserves units in Redis before calling the provider; login, quota exhaustion, and quota service failure prevent paid calls. There is no public access code in application source. The local loopback workflow remains unaffected. The hosted flow has fixture coverage. Verify a gated request separately to confirm provider and Redis connectivity.

### Weekly recap

The Profile drawer can generate and download an English Bulbul voice report from the last seven days of dated local practice sessions and personal scans. It excludes sample scans and cannot reconstruct activity recorded before this upgrade. The clip duration varies. `POST /api/reports/weekly-voice` spends one request unit. The voice recall drawer also offers targeted audio after a weak Prism result.

### First visit and study notes

Choose **Practise a skill** to start German or coding without an account. Each path has four units of three questions. Open any unit to skip ahead, or continue from your last new correct answer. Each question earns 30 XP once. Progress counts correct answers, including retries. The six original questions retain their IDs and XP. The recorded scan is labelled separately. Judge access enables live transcription on the original three memory questions per track, confidence bars and targeted audio. The additional exercises run locally.

My notes converts pasted definitions and sentences to temporary recall cards in the browser. With live access, POST /api/notes submits a simple English PDF to Sarvam Document AI Parse after explicit selection and confirmation. No app storage of notes. Only upload material suitable for the provider's retention policy. Input is limited to 2 MiB, a simple 1–3 page tree and 12,000 output characters. Compressed object trees and complex PDFs may require printing selected pages to PDF or pasting text. The structural preflight is conservative, not a full parser. Hosted jobs reserve 10 units each regardless of file size, with the provider's 20-page Parse limit as the outer bound. Do not auto-retry timeouts. Document AI is fixture-tested.
