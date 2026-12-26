# Motion Smash 3D (core build)

## Deploy (Render, free tier)
1. Push this folder to a GitHub repository.
2. On render.com create a Web Service: build `npm install`, start `npm start`.
3. Optional env var `PUBLIC_URL=https://your-app.onrender.com` (used in the QR link).
HTTPS and secure WebSockets come with the Render URL. No database: sessions live in memory, so run one instance.
Free services sleep when idle, so the first load can take about a minute. Check Render's current limits.

## Play
TV: open the URL in the Samsung Internet browser, choose Play badminton.
Phone: scan the QR, tap "Enable motion and connect", then Ready (or choose a mode with the TV remote).
Back / Esc pauses a match. Footwork is automatic; you time and aim the swing.

## Local run
`npm install && npm start`. Phone sensors need HTTPS, so test motion on the deployed URL or through an HTTPS tunnel.

## Not yet built
React/TypeScript, human-like models and animations, recorded sounds, crowd audio and music, tutorial,
match history, player names, graphics menu. Not tested on a real phone or a Tizen TV.
