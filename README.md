# HabitForge
**This year, for real—even after life gets in the way.**

A voice-first study coach for the Sarvam AI Year-End Hackathon, Learn a New Skill track. Returning after semester exams? Check three topics and pick up at the one that needs the most practice.

## Try it
- The public hosted preview uses local quizzes, XP and browser storage, and includes the recorded live Prism scan. Voice and live AI requests are intentionally disabled there. See [the hosted preview files](docs/) and [the verified 15-second Prism recording](docs/HabitForge-Prism-15s.mp4).
- Download the project and open HabitForge.html for the offline quest map. Choose DSA or beginner German. Each trail has three interactive challenges. A first clear earns 30 XP, every 60 XP unlocks a level, and the trophy room tracks milestones. Replays are free. Progress stays in browser storage.
- For live AI, install Node.js 22 or newer, copy .env.example to .env and set SARVAM_API_KEY locally. Keep .env private. On Windows run Start-HabitForge.cmd. Elsewhere run `npm start` and open the printed local URL. No dependencies to install.
- Voice plan records up to 29 seconds. Sarvam Dictate transcribes a goal and Sarvam 105B proposes five 15-minute exercises. The plan is saved in this browser separately from the two preset trails.
- Memory scan accepts typed answers or short clips. Saaras v4 transcribes speech in codemix mode. Sarvam Prism evaluates the three answers against study notes. Its choice probabilities and expected recall scores are different measures. These estimates cover only the answers supplied. Weak or uncertain areas get preset reminders and a practice challenge.
- Use sample answers to test the scan. Samples earn no personal scan bonus. The first personal scan each day awards 20 XP. Use one consistent URL to keep your local progress.

## Recording
On desktop Chrome, click Record 15s demo in the live app. Select Record 15s demo again and share only that tab. The recorder sends the three example answers to Prism and downloads a silent recording only after a successful scan within the recording window. Inspect the recording before sharing.

## Development
- `node build-preview.mjs` rebuilds the standalone HTML from public/ and the preset questions.
- `node build-hosted-preview.mjs` prepares the static `docs/` directory for GitHub Pages or Vercel. It does not include the API key or backend.
- `node --test tests/*.test.mjs` runs offline tests with provider fixtures.
- `node verify-live.mjs` makes billable test requests using a synthetic study sheet and test sentence. Document AI and Bulbul are probes only. The document upload UI and audio refresher are future work.
- The Node server bundles art.js, game.js and app.js in that order. It serves a fixed set of public files. Keep it bound to loopback. Add authentication and quotas before exposing live API endpoints publicly.

## Routes
- POST /api/goals/from-voice — raw browser audio to Dictate and Sarvam 105B
- POST /api/transcribe — raw browser audio to Saaras
- POST /api/comeback/scan-turn — JSON with track, topic and answer for one topic
- POST /api/comeback/scan — JSON with track and answers indexed by topic ID
- GET /api/tracks and GET /api/status — available trails and key presence

[Prism documentation](https://docs.sarvam.ai/api/token-factory/decisions-api) · [Speech](https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/rest-api)

The PRD and MVP describe the wider roadmap. This version uses a local Node backend and browser storage. Hosted sync, automated reminders and weekly reports remain planned.
